import {
    Component, Input, Output, EventEmitter, ChangeDetectionStrategy,
    ViewEncapsulation, PLATFORM_ID, Inject, OnInit, OnDestroy, OnChanges, SimpleChanges,
    ChangeDetectorRef, NgZone, ViewChild, ElementRef
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { CdkVirtualScrollViewport, ScrollingModule } from '@angular/cdk/scrolling';
import { Subject, BehaviorSubject } from 'rxjs';
import { map } from 'rxjs/operators';
import { ColumnConditionFilter } from '../../models/filter.model';

import { UltraGridColumn, ValueColumnModel } from '../../models/column.model';
import { UltraGridRow, UltraGridNode, UltraGridGroupNode } from '../../models/row.model';
import { UltraGridConfig } from '../../models/grid-config.model';
import { SORTING_WORKER_CODE } from '../../workers/generated/sorting.worker.code';
import { ServerDataSource, GetRowsParams } from '../../datasources/server-datasource.interface';
import { InfiniteScrollDataSource } from '../../datasources/infinite-scroll.datasource';
import { GridFlattenerService } from '../../core/grid-flattener.service';
import { ExcelExportService } from '../../services/excel-export.service';
import { ExcelExportOptions } from '../../workers/excel.worker';

import { HeaderComponent } from '../header/header.component';
import { RowComponent } from '../row/row.component';
import { PaginationComponent } from '../pagination/pagination.component';
import { HeaderMenuComponent } from '../header-menu/header-menu.component';
import { ChooseColumnsComponent } from '../choose-columns/choose-columns.component';
import { HeaderFilterComponent } from '../header-filter/header-filter.component';
import { SideBarComponent } from '../side-bar/side-bar.component';

@Component({
    selector: 'bways-grid',
    standalone: true,
    imports: [
        CommonModule,
        ScrollingModule,
        HeaderComponent,
        RowComponent,
        PaginationComponent,
        HeaderMenuComponent,
        ChooseColumnsComponent,
        HeaderFilterComponent,
        SideBarComponent
    ],
    template: `
    <div class="ug-wrapper" [ngClass]="config.theme || 'ag-theme-alpine'">
      
      <div class="ug-main">
        <ug-header
          #headerComponent
          [columns]="visibleColumns"
          [sortModel]="sortModel"
          [isAllSelected]="isAllSelected"
          (sortChanged)="onSortChanged($event)"
          (columnsReordered)="onColumnsReordered($event)"
          (columnResized)="onColumnResized($event)"
          (headerCheckboxClicked)="onHeaderCheckboxClicked($event)"
          (menuClicked)="onHeaderMenuClicked($event)"
          (filterClicked)="onHeaderFilterClicked($event)">
        </ug-header>

        <div class="ug-body">
          <ng-container *ngIf="isBrowser; else ssrPlaceholder">
            <cdk-virtual-scroll-viewport 
              #viewport
              [itemSize]="rowHeight" 
              class="ug-viewport"
              (scroll)="onViewportScroll()">
              
              <ug-row
                *cdkVirtualFor="let row of _internalDataSource || renderedLocalData; let i = index; trackBy: trackByRowId"
                [row]="row || getPlaceholderRow(i)"
                [columns]="visibleColumns"
                [rowHeight]="rowHeight"
                [isExpanded]="isGroupExpanded(row!)"
                [selectionVersion]="selectionVersion"
                (groupToggled)="toggleGroup(row!.id.toString())"
                (click)="onRowClicked(row)">
              </ug-row>

            </cdk-virtual-scroll-viewport>
          </ng-container>

          <ng-template #ssrPlaceholder>
            <div class="ug-ssr-container">
              <ug-row
                *ngFor="let row of ssrData; trackBy: trackByRowId"
                [row]="row"
                [columns]="visibleColumns"
                [rowHeight]="rowHeight"
                [selectionVersion]="selectionVersion">
              </ug-row>
            </div>
          </ng-template>
        </div>

        <div class="ug-status-bar" *ngIf="config.statusBar">
          <span>Total Rows: {{ totalCount }}</span>
          <span style="margin-left: 16px;">Selected: {{ selectedRowsCount }}</span>
        </div>

        <ug-pagination
          *ngIf="showPagination"
          [totalCount]="totalCount"
          [pageSize]="pageSize"
          [currentPage]="currentPage"
          (pageChanged)="onPageChanged($event)"
          (pageSizeChanged)="onPageSizeChanged($event)">
        </ug-pagination>
      </div>

      <ug-side-bar 
        *ngIf="config.sideBar" 
        [activeTab]="config.sideBarDefaultTab || null"
        [columns]="columns" 
        [rowData]="rowData"
        [activeFilters]="activeFilters"
        [conditionFilters]="conditionFilters"
        [groupModel]="groupModel"
        [valuesModel]="valuesModel"
        [pivotMode]="!!config.pivotMode"
        [pivotColumns]="pivotColumns"
        [savedReportNames]="savedReportNames"
        (columnsUpdated)="onSideBarColumnsUpdated($event)"
        (groupModelUpdated)="onSideBarGroupModelUpdated($event)"
        (valuesModelUpdated)="onValuesModelUpdated($event)"
        (pivotModeUpdated)="onSideBarPivotModeUpdated($event)"
        (pivotModelUpdated)="onSideBarPivotModelUpdated($event)"
        (exportExcelClicked)="exportExcel({ includeHeaders: true })"
        (filterApplied)="onFilterApplied($event)"
        (conditionFilterChanged)="onConditionFilterChanged($event)"
        (clearAllFilters)="onClearAllFilters()"
        (saveReportRequested)="handleSaveReport($event)"
        (loadReportRequested)="handleLoadReport($event)">
      </ug-side-bar>

    </div>

    <!-- Floating overlays rendered OUTSIDE .ug-wrapper to avoid backdrop-filter containing block -->
    <ug-header-menu
        [column]="activeMenuColumn"
        [isOpen]="isMenuOpen"
        [position]="menuPosition"
        [groupModel]="groupModel"
        (closeMenu)="onMenuClosed()"
        (sort)="onMenuSort($event)"
        (pin)="onMenuPin($event)"
        (autosize)="onMenuAutosize($event)"
        (group)="onMenuGroup($event)"
        (chooseColumns)="onMenuChooseColumns()">
      </ug-header-menu>

      <ug-header-filter
        [column]="activeFilterColumn"
        [isOpen]="isFilterOpen"
        [position]="filterPosition"
        [uniqueValues]="activeFilterUniqueValues"
        [activeFilterSet]="getFilterSetForColumn(activeFilterColumn?.field)"
        (closeFilter)="onFilterClosed()"
        (filterApplied)="onFilterApplied($event)">
      </ug-header-filter>

      <div class="ug-cc-overlay-container" *ngIf="isChooseColumnsOpen" [style.top.px]="chooseColumnsPosition.y" [style.left.px]="chooseColumnsPosition.x">
        <ug-choose-columns 
          [columns]="columns" 
          (columnsChanged)="onChooseColumnsUpdated($event)"
          (closePanel)="isChooseColumnsOpen = false">
        </ug-choose-columns>
      </div>
  `,
    styleUrls: ['./ultra-grid.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None
})
export class UltraGridComponent implements OnInit, OnDestroy, OnChanges {
    private _workerInitialized = false;

    @ViewChild('headerComponent', { read: ElementRef }) headerElement?: ElementRef;
    @ViewChild('viewport') viewport?: CdkVirtualScrollViewport;

    @Input() columns: UltraGridColumn[] = [];
    @Input() rowData: any[] = [];
    @Input() serverDataSource?: ServerDataSource;
    @Input() config: UltraGridConfig = {
        rowHeight: 40,
        theme: 'ag-theme-alpine',
        sideBarDefaultTab: null
    };
    @Input() pagination: boolean = false;
    @Input() pageSize: number = 100;

    @Output() rowClicked = new EventEmitter<UltraGridRow>();
    @Output() sortChanged = new EventEmitter<{ field: string, direction: 'asc' | 'desc' | null }[]>();
    @Output() selectionChanged = new EventEmitter<any[]>();

    public getSelectedRows(): any[] {
        if (!this._mappedRowData) return [];
        return this._mappedRowData.filter(row => (row as any).selected).map(row => row.data);
    }

    isBrowser: boolean;

    visibleColumns: UltraGridColumn[] = [];
    sortModel: { field: string, direction: 'asc' | 'desc' }[] = [];
    @Input() groupModel: string[] = [];
    @Input() valuesModel: ValueColumnModel[] = [];
    @Input() pivotColumns: string[] = [];
    groupStateMap = new Map<string, boolean>();

    private _dynamicPivotColumns: UltraGridColumn[] = []; // Dynamic pillars for pivot mode
    private _userColumns: UltraGridColumn[] = []; // Backup of original columns
    private _isRebuildingColumns = false;

    _internalDataSource?: InfiniteScrollDataSource<UltraGridRow>;
    _localTreeData: UltraGridNode[] = [];
    _unpaginatedLocalData: UltraGridRow[] = [];
    _mappedRowData: UltraGridRow[] = []; // Cached array
    renderedLocalData: UltraGridRow[] = [];
    ssrData: UltraGridRow[] = [];

    totalCount = 0;
    currentPage = 1;
    selectionVersion = 0;

    isMenuOpen = false;
    activeMenuColumn?: UltraGridColumn;
    menuPosition = { x: 0, y: 0 };

    isFilterOpen = false;
    activeFilterColumn?: UltraGridColumn;
    filterPosition = { x: 0, y: 0 };
    activeFilterUniqueValues: any[] = [];

    // Tracks active filters per column: fieldName -> Set of checked values
    activeFilters: Map<string, Set<any>> = new Map();

    // Tracks condition-based filters per column
    conditionFilters: Map<string, ColumnConditionFilter> = new Map();

    isChooseColumnsOpen = false;
    chooseColumnsPosition = { x: 0, y: 0 };
    
    savedReportNames: string[] = [];

    private destroy$ = new Subject<void>();
    private sortingWorker?: Worker;
    private sortingWorkerUrl?: string;

    private _unflattenedTreeData: UltraGridNode[] = [];

    private hasCheckboxSelection = false;
    private hasHeaderCheckboxSelection = false;

    get rowHeight() { return this.config.rowHeight || 40; }
    get showPagination() { return this.pagination || !!this.serverDataSource; }

    constructor(
        @Inject(PLATFORM_ID) platformId: Object,
        private cdr: ChangeDetectorRef,
        private ngZone: NgZone,
        private flattener: GridFlattenerService,
        private excelExportService: ExcelExportService
    ) {
        this.isBrowser = isPlatformBrowser(platformId);
        this.initSortingWorker();
    }

    ngOnInit() {
        this.hasCheckboxSelection = this.columns.some(c => c.checkboxSelection);
        this.hasHeaderCheckboxSelection = this.columns.some(c => c.headerCheckboxSelection);
        this.updateVisibleColumns();

        if (this.serverDataSource && this.isBrowser) {
            if (!this.pagination) {
                this._internalDataSource = new InfiniteScrollDataSource<UltraGridRow>(
                    this.wrapServerDataSource(this.serverDataSource),
                    this.config.bufferSize || 200
                );
            } else {
                this.fetchServerPage(1);
            }
        }
        
        if (this.isBrowser) {
            this.loadSavedReportNames();
        }
    }

    get selectedRowsCount() {
        if (!this._mappedRowData) return 0;
        return this._mappedRowData.filter(row => (row as any).selected).length;
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes['rowData']) {
            this.totalCount = this.rowData.length;

            this._mappedRowData = this.rowData.map((data, index) => ({
                id: index,
                type: 'leaf',
                level: 0,
                data: data
            }));

            if (this.sortingWorker) {
                this.sortingWorker.postMessage({ action: 'INIT', rows: this._mappedRowData });
            }

            // We do not immediately `applyLocalData()` here anymore if we have a worker,
            // because INIT needs to finish first. If no worker, we apply directly.
            if (!this.sortingWorker) {
                this.applyLocalData();
            }

            if (!this.isBrowser) {
                this.ssrData = this.renderedLocalData.slice(0, 50);
            }
        }
    }

    ngOnDestroy() {
        this.destroy$.next();
        this.destroy$.complete();
        if (this.sortingWorker) {
            this.sortingWorker.terminate();
        }
        if (this.sortingWorkerUrl) {
            URL.revokeObjectURL(this.sortingWorkerUrl);
        }
        if (this._internalDataSource) {
            this._internalDataSource.disconnect();
        }
    }

    private initSortingWorker() {
        if (this.isBrowser && typeof Worker !== 'undefined') {
            try {
                // Initialize Worker from inline JavaScript string blob
                const blob = new Blob([SORTING_WORKER_CODE], { type: 'application/javascript' });
                this.sortingWorkerUrl = URL.createObjectURL(blob);
                this.sortingWorker = new Worker(this.sortingWorkerUrl);

                this.sortingWorker.onmessage = ({ data }) => {
                    this.ngZone.run(() => {
                        if (data && data.action === 'INIT_DONE') {
                            this._workerInitialized = true;
                            // Now that worker has cached the data, run the first execution
                            this.applyLocalData();
                            return;
                        }

                        const flatList = data.flatList;
                        this._unpaginatedLocalData = flatList;

                        const groupSelectionMap = new Map<string | number, boolean>();

                        // If sort/group happened, the worker returns a new structural tree. Cache it.
                        if (data.resultTree) {
                            this._unflattenedTreeData = data.resultTree;
                        }

                        // If pivot mode returned new dynamic columns, update the grid structure
                        if (data.pivotColumns) {
                            this.handlePivotColumns(data.pivotColumns);
                        }

                        // Always hydrate the structural tree so group node checkmarks strictly persist across flatten events
                        const hydrateTree = (nodes: UltraGridNode[]): boolean => {
                            let allSelected = true;
                            if (nodes.length === 0) allSelected = false;

                            for (let i = 0; i < nodes.length; i++) {
                                const node = nodes[i];
                                if (node.type === 'leaf') {
                                    const cached = this._mappedRowData[node.id as number];
                                    if (cached) {
                                        node.data = cached.data;
                                        
                                        // Re-inject pivot fields lost during worker serialization
                                        if (this.config.pivotMode && data.pivotColumns && this.pivotColumns.length > 0 && typeof node.data === 'object' && node.data !== null) {
                                            const primaryPivot = this.pivotColumns[0];
                                            const rowPivotVal = String(node.data[primaryPivot]);
                                            const cols = data.pivotColumns;
                                            for (let j = 0; j < cols.length; j++) {
                                                const pCol = cols[j];
                                                if (String(pCol.pivotValue) === rowPivotVal) {
                                                    node.data[pCol.field] = node.data[pCol.originalField];
                                                } else {
                                                    node.data[pCol.field] = null;
                                                }
                                            }
                                        }

                                        (node as any).selected = cached.selected;
                                        if (!cached.selected) allSelected = false;
                                    } else {
                                        allSelected = false;
                                    }
                                } else if (node.type === 'group' && (node as any).children) {
                                    const isGroupSelected = hydrateTree((node as any).children);
                                    (node as any).selected = isGroupSelected;
                                    groupSelectionMap.set(node.id, isGroupSelected);
                                    if (!isGroupSelected) allSelected = false;
                                }
                            }
                            return allSelected;
                        };

                        if (this._unflattenedTreeData) {
                            hydrateTree(this._unflattenedTreeData);
                        }

                        // Sync the flat list data payload and strictly enforce selection states
                        for (let i = 0; i < flatList.length; i++) {
                            const row = flatList[i];
                            if (row.type === 'leaf') {
                                const cached = this._mappedRowData[row.id as number];
                                if (cached) {
                                    if (!row.data) row.data = cached.data;
                                    row.selected = cached.selected;
                                }
                            } else if (row.type === 'group') {
                                row.selected = groupSelectionMap.has(row.id) ? groupSelectionMap.get(row.id) : (row.selected || false);
                            }
                        }

                        this.totalCount = this._unpaginatedLocalData.length;
                        this.updatePaginationForLocalData();
                        this.cdr.markForCheck();
                    });
                };
            } catch (e) {
                console.warn('Web worker initialization failed, falling back to local sorting', e);
            }
        }
    }

    private updateVisibleColumns() {
        // Source selection: 
        // 1. If we have dynamic pivot results, use those as the base.
        // 2. Otherwise, use the standard columns input.
        let baseColumns = (this.config.pivotMode && this.pivotColumns.length > 0 && this._dynamicPivotColumns.length > 0)
            ? [...this._dynamicPivotColumns]
            : [...this.columns];

        // If grouping is active, we MUST HAVE an Auto Group Column at index 0
        if (this.groupModel.length > 0) {
            // Find or Create Auto Column
            let autoCol = baseColumns.find(c => c.field === 'ag-Grid-AutoColumn');
            
            // Dynamically set header name based on active group
            let groupHeaderName = 'Group';
            if (this.groupModel.length === 1) {
                const sourceCol = this.columns.find(c => c.field === this.groupModel[0]);
                if (sourceCol) {
                    groupHeaderName = sourceCol.headerName || sourceCol.field;
                }
            } else if (this.groupModel.length > 1) {
                groupHeaderName = 'Groups';
            }

            if (!autoCol) {
                autoCol = {
                    field: 'ag-Grid-AutoColumn',
                    headerName: groupHeaderName,
                    width: 250,
                    pinned: 'left',
                    checkboxSelection: this.hasCheckboxSelection,
                    headerCheckboxSelection: this.hasHeaderCheckboxSelection
                };
                baseColumns.unshift(autoCol);
            } else {
                autoCol.headerName = groupHeaderName; // Ensure Name Updates dynamically
                // Ensure it's at the front and pinned
                const idx = baseColumns.indexOf(autoCol);
                baseColumns.splice(idx, 1);
                baseColumns.unshift(autoCol);
                autoCol.pinned = 'left';
            }
        }

        // Hide columns that are currently inside the group model so we don't display dual columns
        const temp = baseColumns.filter(c => !c.hide && (c.field === 'ag-Grid-AutoColumn' || !this.groupModel.includes(c.field)));
        const left = temp.filter(c => c.pinned === 'left');
        const right = temp.filter(c => c.pinned === 'right');
        const center = temp.filter(c => !c.pinned);

        let currLeft = 0;
        left.forEach(c => {
            c._leftOffset = currLeft;
            currLeft += (c.width || 200);
        });

        let currRight = 0;
        [...right].reverse().forEach(c => {
            c._rightOffset = currRight;
            currRight += (c.width || 200);
        });

        this.visibleColumns = [...left, ...center, ...right];

        // Ensure checkbox selection and header checkbox selection strictly stay on the first visible column 
        // (which should be the Auto Group Column if grouping is active)
        if (this.visibleColumns.length > 0) {
            this.visibleColumns.forEach((c, index) => {
                if (c.field === 'ag-Grid-AutoColumn') {
                   c.checkboxSelection = this.hasCheckboxSelection;
                   c.headerCheckboxSelection = this.hasHeaderCheckboxSelection;
                } else {
                   // If it's not the auto-column, and we ARE grouping, it shouldn't have checkboxes
                   if (this.groupModel.length > 0) {
                       c.checkboxSelection = false;
                       c.headerCheckboxSelection = false;
                   } else {
                       // Normal mode: first column gets it
                       c.checkboxSelection = index === 0 ? this.hasCheckboxSelection : false;
                       c.headerCheckboxSelection = index === 0 ? this.hasHeaderCheckboxSelection : false;
                   }
                }
            });
        }
        
        this.cdr.markForCheck();
    }

    private wrapServerDataSource(source: ServerDataSource): ServerDataSource<UltraGridRow> {
        return {
            getRows: (params: GetRowsParams) => {
                return source.getRows({ ...params, sortModel: this.sortModel }).pipe(
                    map(res => ({
                        ...res,
                        rows: res.rows.map((r, i) => ({ id: i + params.startRow, type: 'leaf', level: 0, data: r }))
                    }))
                );
            }
        };
    }

    applyLocalData() {
        if (!this.rowData) return;
        if (this.sortingWorker && !this._workerInitialized) return; // Wait for worker INIT_DONE

        let processed: UltraGridRow[] = this._mappedRowData;

        // Prepare Filter Model for Worker by converting Set to Array
        const filterModelObj: { [key: string]: any[] } = {};
        let hasFilter = false;
        if (this.activeFilters.size > 0) {
            hasFilter = true;
            for (const [field, selectedSet] of this.activeFilters.entries()) {
                filterModelObj[field] = Array.from(selectedSet);
            }
        }

        const hasSort = this.sortModel.length > 0;

        // Prepare State Map for Worker
        const stateMapObj: { [key: string]: boolean } = {};
        for (const [key, value] of this.groupStateMap.entries()) {
            stateMapObj[key] = value;
        }

        // Prepare Aggregations map: merge static aggFunc from column defs with dynamic valuesModel
        const aggregations: { [key: string]: string } = {};
        // Static aggFunc from column definitions
        for (const col of this.columns) {
            if (col.aggFunc) {
                aggregations[col.field] = col.aggFunc;
            }
        }
        // Dynamic values from Values panel
        if (this.valuesModel.length > 0) {
            for (const vCol of this.valuesModel) {
                if (!aggregations[vCol.field]) {
                    aggregations[vCol.field] = vCol.aggFunc;
                }
            }
        } else {
            // Default: aggregate all numeric columns if Values panel is empty
            for (const col of this.columns) {
                if (!aggregations[col.field] && this.isNumericColumn(col.field)) {
                    aggregations[col.field] = 'sum';
                }
            }
        }

        if (hasFilter || hasSort || this.groupModel.length > 0 || this.conditionFilters.size > 0) {
            if (this.sortingWorker) {
                this.sortingWorker.postMessage({
                    action: 'EXECUTE',
                    sortModel: this.sortModel,
                    filterModel: hasFilter ? filterModelObj : null,
                    conditionFilters: this.conditionFilters.size > 0 ? Object.fromEntries(this.conditionFilters) : null,
                    groupModel: this.groupModel,
                    groupStateMap: stateMapObj,
                    aggregations: aggregations,
                    groupIncludeFooter: !!this.config.groupIncludeFooter,
                    pivotMode: !!this.config.pivotMode,
                    pivotColumns: this.pivotColumns
                });
                return;
            } else {
                // Fallback to local filtering if Worker fails/unsupported
                if (hasFilter) {
                    processed = processed.filter(row => {
                        for (const [field, selectedSet] of this.activeFilters.entries()) {
                            const cellValue = row.data ? row.data[field] : null;
                            if (!selectedSet.has(cellValue)) return false;
                        }
                        return true;
                    });
                }
                if (hasSort) {
                    processed = this.sortLocal(processed);
                }
            }
        }

        this._localTreeData = processed;
        this.refreshFlattener();
    }

    refreshFlattener() {
        this._unpaginatedLocalData = this.flattener.flatten(this._localTreeData, this.groupStateMap, !!this.config.groupIncludeFooter) as UltraGridRow[];
        this.totalCount = this._unpaginatedLocalData.length;
        this.updatePaginationForLocalData();
        this.cdr.markForCheck();
    }

    private isNumericColumn(field: string): boolean {
        // First, check if the field name or its corresponding column header suggests it's a date/time
        const lowerField = field.toLowerCase();
        const col = this.columns.find(c => c.field === field);
        const lowerHeader = col?.headerName?.toLowerCase() || '';

        // If field or header name contains date/time keywords, do not treat as numeric
        if (lowerField.includes('date') || lowerField.includes('time') || lowerField.includes('ata') ||
            lowerHeader.includes('date') || lowerHeader.includes('time') || lowerHeader.includes('ata')) {
            return false;
        }

        // Check up to the first 20 rows to determine if the column contains numeric data
        const rowsToCheck = Math.min(20, this._unpaginatedLocalData.length);
        if (rowsToCheck === 0) return false;

        let hasNumeric = false;

        for (let i = 0; i < Math.min(rowsToCheck, this._unpaginatedLocalData.length); i++) {
            const val = this._unpaginatedLocalData[i]?.data?.[field];
            if (val !== undefined && val !== null && val !== '') {
                const strVal = String(val).trim();
                // Reject if it contains alphabetic letters (e.g. "User 1" or "101 USD")
                if (/[a-zA-Z]/.test(strVal)) return false;

                // Robust numeric parsing: handle accounting format () and various minus signs
                let isNegative = strVal.startsWith('(') && strVal.endsWith(')');
                let cleanStr = strVal.replace(/[\u2212\u2013\u2014]/g, '-');
                if (cleanStr.includes('-')) isNegative = true;
                cleanStr = cleanStr.replace(/[^0-9.]/g, '');

                const parsed = cleanStr ? Number(cleanStr) : NaN;
                if (!isNaN(parsed)) {
                    hasNumeric = true;
                }
            }
        }
        return hasNumeric;
    }

    toggleGroup(groupId: string) {
        const isExpanded = this.groupStateMap.get(groupId);
        this.groupStateMap.set(groupId, !isExpanded);

        const stateObj = Object.fromEntries(this.groupStateMap);

        if (this.sortingWorker) {
            // High-performance path: only trigger flattening on the already-cached tree
            this.sortingWorker.postMessage({
                action: 'FLATTEN_ONLY',
                groupStateMap: stateObj,
                groupIncludeFooter: !!this.config.groupIncludeFooter
            });
        } else {
            // Fallback for non-worker mode
            this.refreshFlattener();
        }
    }

    isGroupExpanded(row: UltraGridRow): boolean {
        if (!row || row.type !== 'group') return false;
        return !!this.groupStateMap.get(row.id as string);
    }

    private sortLocal(rows: UltraGridRow[]): UltraGridRow[] {
        return [...rows].sort((a, b) => {
            for (const sort of this.sortModel) {
                const { field, direction } = sort;
                const valA = a.data ? a.data[field] : null;
                const valB = b.data ? b.data[field] : null;

                if (valA === valB) continue;

                const comparison = valA > valB ? 1 : -1;
                return direction === 'asc' ? comparison : -comparison;
            }
            return 0;
        });
    }

    private updatePaginationForLocalData() {
        if (this.pagination && !this.serverDataSource) {
            const start = (this.currentPage - 1) * this.pageSize;
            const end = start + this.pageSize;
            this.renderedLocalData = this._unpaginatedLocalData.slice(start, end);
        } else if (!this.serverDataSource) {
            this.renderedLocalData = this._unpaginatedLocalData;
        }
    }

    fetchServerPage(page: number) {
        if (!this.serverDataSource) return;

        const startRow = (page - 1) * this.pageSize;
        const endRow = startRow + this.pageSize;

        this.serverDataSource.getRows({
            startRow,
            endRow,
            sortModel: this.sortModel
        }).subscribe(res => {
            this.totalCount = res.totalCount;
            this.renderedLocalData = res.rows.map((r, i) => ({ id: startRow + i, type: 'leaf', level: 0, data: r }));
            this.currentPage = page;
            this.cdr.markForCheck();
        });
    }

    /**
     * Triggers a Web-Worker powered Excel export of the grid data.
     */
    public async exportExcel(options: ExcelExportOptions = {}): Promise<void> {
        const sourceColumns = this.visibleColumns;

        let exportData: any[] = [];

        // When grouped, _unpaginatedLocalData only has expanded visible nodes.
        // We use the full nested _unflattenedTreeData so the export worker can extract all nested rows recursively.
        exportData = this._unflattenedTreeData && this._unflattenedTreeData.length > 0
            ? this._unflattenedTreeData
            : this._unpaginatedLocalData;

        try {
            // Merge options from gridConfig if available
            const finalOptions: any = { ...options };
            if (this.config.excelExportOptions?.customHeaders) {
                finalOptions.customHeaders = this.config.excelExportOptions.customHeaders;
            }
            console.log('Final Export Options:', finalOptions);

            await this.excelExportService.exportDataAsExcel(finalOptions, sourceColumns, exportData);
        } catch (error) {
            console.error('UltraGrid Excel Export Failed:', error);
        }
    }

    onPageChanged(page: number) {
        if (this.serverDataSource && this.pagination) {
            this.fetchServerPage(page);
        } else {
            this.currentPage = page;
            this.applyLocalData();
        }
    }

    onSortChanged(event: { field: string, direction: 'asc' | 'desc' | null }) {
        if (this.config.multiSort) {
            const existingIdx = this.sortModel.findIndex(m => m.field === event.field);
            if (event.direction === null) {
                if (existingIdx >= 0) {
                    this.sortModel = this.sortModel.filter(m => m.field !== event.field);
                }
            } else {
                if (existingIdx >= 0) {
                    const newModel = [...this.sortModel];
                    newModel[existingIdx] = { ...newModel[existingIdx], direction: event.direction };
                    this.sortModel = newModel;
                } else {
                    this.sortModel = [...this.sortModel, { field: event.field, direction: event.direction }];
                }
            }
        } else {
            if (event.direction === null) this.sortModel = [];
            else this.sortModel = [{ field: event.field, direction: event.direction }];
        }

        this.sortChanged.emit(this.sortModel);

        // Re-fetch or re-sort
        if (this.serverDataSource) {
            if (this._internalDataSource) {
                this._internalDataSource = new InfiniteScrollDataSource<UltraGridRow>(
                    this.wrapServerDataSource(this.serverDataSource),
                    this.config.bufferSize || 200
                );
            } else if (this.pagination) {
                this.fetchServerPage(1);
            }
        } else {
            this.applyLocalData();
        }
    }

    onColumnsReordered(cols: UltraGridColumn[]) {
        this.columns = cols;
        this.updateVisibleColumns();
        this.cdr.markForCheck();
    }

    onViewportScroll() {
        if (this.viewport && this.headerElement) {
            const scrollLeft = this.viewport.elementRef.nativeElement.scrollLeft;
            this.headerElement.nativeElement.scrollLeft = scrollLeft;
        }
    }

    onSideBarColumnsUpdated(cols: UltraGridColumn[]) {
        this.columns = cols;
        this.updateVisibleColumns();
        this.cdr.markForCheck();
    }

    onSideBarGroupModelUpdated(model: string[]) {
        this.groupModel = model;
        this.updateVisibleColumns();
        this.applyLocalData();
        this.cdr.markForCheck();
    }

    onColumnResized(event: { field: string, width: number }) {
        const col = this.columns.find(c => c.field === event.field);
        if (col) {
            col.width = event.width;
            this.updateVisibleColumns();
            this.cdr.markForCheck();
        }
    }

    get isAllSelected(): boolean {
        const targetArray = this._unpaginatedLocalData;
        if (!targetArray || targetArray.length === 0) return false;
        return targetArray.every(r => r.selected);
    }

    onHeaderCheckboxClicked(selected: boolean) {
        // 1. Traverse the full unflattened tree to persist selection to ALL rows matching the filter
        const traverse = (nodes: UltraGridNode[]) => {
            for (const n of nodes) {
                (n as any).selected = selected;
                if (n.type === 'leaf' && this._mappedRowData[n.id as number]) {
                    this._mappedRowData[n.id as number].selected = selected;
                } else if (n.type === 'group' && (n as any).children) {
                    traverse((n as any).children);
                }
            }
        };
        traverse(this._unflattenedTreeData);

        // 2. Update the currently flattened array for instant UI update
        for (const row of this._unpaginatedLocalData) {
            row.selected = selected;
        }

        this.selectionVersion++;
        this.cdr.markForCheck();
        this.selectionChanged.emit(this.getSelectedRows());
    }

    onPageSizeChanged(size: number) {
        this.pageSize = size;
        this.currentPage = 1;
        if (this.serverDataSource && this.pagination) {
            this.fetchServerPage(1);
        } else {
            this.updatePaginationForLocalData();
            this.cdr.markForCheck();
        }
    }

    private selectNodeAndChildren(nodeId: string | number, selected: boolean) {
        // Find the node in the unflattened tree using DFS
        const findNode = (nodes: UltraGridNode[], id: string | number): UltraGridNode | undefined => {
            for (const node of nodes) {
                if (node.id === id) return node;
                if (node.type === 'group' && (node as any).children) {
                    const found = findNode((node as any).children, id);
                    if (found) return found;
                }
            }
            return undefined;
        };

        const targetNode = findNode(this._unflattenedTreeData, nodeId);
        if (!targetNode) return;

        // Collect all leaf IDs under this node, and set group selections
        const leafIdsToUpdate = new Set<number>();
        const groupIdsToUpdate = new Set<string | number>();

        const traverse = (n: UltraGridNode) => {
            (n as any).selected = selected;
            if (n.type === 'leaf') {
                leafIdsToUpdate.add(n.id as number);
                if (this._mappedRowData[n.id as number]) {
                    this._mappedRowData[n.id as number].selected = selected;
                }
            } else if (n.type === 'group' && (n as any).children) {
                groupIdsToUpdate.add(n.id);
                (n as any).children.forEach((child: UltraGridNode) => traverse(child));
            }
        };
        traverse(targetNode);

        // Update the flattened list in O(N) time so the UI reflects it instantly
        for (let i = 0; i < this._unpaginatedLocalData.length; i++) {
            const row = this._unpaginatedLocalData[i];
            if (row.type === 'leaf' && leafIdsToUpdate.has(row.id as number)) {
                row.selected = selected;
            } else if (row.type === 'group' && groupIdsToUpdate.has(row.id)) {
                row.selected = selected;
            }
        }
    }

    onRowClicked(row: UltraGridRow | undefined) {
        if (!row) return;

        let newSelectedState = true;

        if (this.config.rowSelection === 'single') {
            this._unpaginatedLocalData.forEach(r => r.selected = false);
            this._mappedRowData.forEach(r => { if (r) r.selected = false; });
            row.selected = true;
            if (row.type === 'leaf' && this._mappedRowData[row.id as number]) {
                this._mappedRowData[row.id as number].selected = true;
            }
        } else if (this.config.rowSelection === 'multiple') {
            newSelectedState = !row.selected;
            row.selected = newSelectedState;

            if (row.type === 'leaf' && this._mappedRowData[row.id as number]) {
                this._mappedRowData[row.id as number].selected = newSelectedState;
            } else if (row.type === 'group') {
                this.selectNodeAndChildren(row.id, newSelectedState);
            }
        }

        this.selectionVersion++;
        this.rowClicked.emit(row);
        this.cdr.markForCheck();
        this.selectionChanged.emit(this.getSelectedRows());
    }

    getPlaceholderRow(index: number): UltraGridRow {
        return {
            id: `placeholder-${index}`,
            type: 'leaf',
            level: 0,
            data: null
        };
    }

    trackByRowId(index: number, item: UltraGridRow | undefined): string | number {
        return item ? item.id : index;
    }

    onHeaderMenuClicked(event: { column: UltraGridColumn, event: MouseEvent }) {
        this.activeMenuColumn = event.column;
        let x = event.event.clientX;
        const y = event.event.clientY;
        const panelWidth = 250;
        if (typeof window !== 'undefined' && (x + panelWidth > window.innerWidth)) {
            x = Math.max(0, window.innerWidth - panelWidth - 20);
        }
        this.menuPosition = { x, y };
        this.isMenuOpen = true;
        this.cdr.markForCheck();
    }

    onMenuClosed() {
        this.isMenuOpen = false;
        this.activeMenuColumn = undefined;
        this.cdr.markForCheck();
    }

    onMenuSort(event: { field: string, direction: 'asc' | 'desc' }) {
        this.onSortChanged(event);
    }

    onMenuPin(event: { field: string, pinned: 'left' | 'right' | null }) {
        const col = this.columns.find(c => c.field === event.field);
        if (col) {
            col.pinned = event.pinned || undefined;
            this.updateVisibleColumns();
            this.cdr.markForCheck();
        }
    }

    onMenuAutosize(event: { field: string, all: boolean }) {
        // Basic implementation: set width to 200px or calculate based on sampling
        // A complete implementation would measure Canvas TextMetrics
        if (event.all) {
            this.columns.forEach(c => c.width = 200);
        } else {
            const col = this.columns.find(c => c.field === event.field);
            if (col) col.width = 250;
        }
        this.updateVisibleColumns();
        this.cdr.markForCheck();
    }

    onMenuGroup(event: { field: string }) {
        if (!this.groupModel) {
            this.groupModel = [];
        }

        if (this.groupModel.includes(event.field)) {
            // Remove from grouping
            this.groupModel = this.groupModel.filter(f => f !== event.field);
        } else {
            // Add to grouping
            this.groupModel = [...this.groupModel, event.field];
        }

        this.updateVisibleColumns();
        this.applyLocalData();
        this.cdr.markForCheck();
    }

    onMenuChooseColumns() {
        this.isChooseColumnsOpen = true;
        // Position it slightly shifted from the menu icon
        let x = this.menuPosition.x + 20;
        const y = this.menuPosition.y + 20;
        const panelWidth = 250;
        if (typeof window !== 'undefined' && (x + panelWidth > window.innerWidth)) {
            x = Math.max(0, window.innerWidth - panelWidth - 20);
        }
        this.chooseColumnsPosition = { x, y };
        this.isMenuOpen = false;
        this.cdr.markForCheck();
    }

    onChooseColumnsUpdated(columns: UltraGridColumn[]) {
        this.columns = columns;
        this.updateVisibleColumns();
        this.cdr.markForCheck();
    }

    // --- Filter logic ---

    getFilterSetForColumn(field?: string): Set<any> {
        if (!field) return new Set();
        return this.activeFilters.get(field) || new Set();
    }

    onHeaderFilterClicked(event: { column: UltraGridColumn, event: MouseEvent }) {
        this.activeFilterColumn = event.column;
        let x = event.event.clientX;
        const y = event.event.clientY;
        const panelWidth = 300;
        if (typeof window !== 'undefined' && (x + panelWidth > window.innerWidth)) {
            x = Math.max(0, window.innerWidth - panelWidth - 20);
        }
        this.filterPosition = { x, y };
        this.isFilterOpen = true;

        // Calculate unique values based on un-paginated / un-filtered raw data
        const uniqueSet = new Set<any>();
        this.rowData.forEach(row => {
            const val = row[event.column.field];
            uniqueSet.add(val);
        });

        // Convert to array and sort (keeping nulls/blanks separate logically)
        this.activeFilterUniqueValues = Array.from(uniqueSet).sort((a, b) => {
            if (a === null || a === undefined || a === '') return -1;
            if (b === null || b === undefined || b === '') return 1;
            return a > b ? 1 : -1;
        });

        this.cdr.markForCheck();
    }

    onFilterClosed() {
        this.isFilterOpen = false;
        this.activeFilterColumn = undefined;
        this.cdr.markForCheck();
    }

    onFilterApplied(event: { field: string, selected: Set<any> }) {
        if (event.selected.size === 0) {
            // Empty filter means "Clear Filter / Show All"
            this.activeFilters.delete(event.field);
        } else {
            this.activeFilters.set(event.field, event.selected);
        }

        this.currentPage = 1; // Reset to page 1 on filter
        this.applyLocalData(); // Re-run pipeline (filter -> sort -> paginate)
    }

    onClearAllFilters() {
        this.activeFilters.clear();
        this.conditionFilters.clear();
        this.currentPage = 1;
        this.applyLocalData();
        this.cdr.markForCheck();
    }

    onConditionFilterChanged(event: { field: string, filter: ColumnConditionFilter | null }) {
        if (event.filter === null) {
            this.conditionFilters.delete(event.field);
        } else {
            this.conditionFilters.set(event.field, event.filter);
        }
        this.currentPage = 1;
        this.applyLocalData();
        this.cdr.markForCheck();
    }

    private handlePivotColumns(dynamicPivotCols: any[]) {
        if (!this.config.pivotMode) {
            this._dynamicPivotColumns = [];
            return;
        }
        
        // Transform worker dynamic cols into UltraGridColumn definitions
        const newPivotCols: UltraGridColumn[] = dynamicPivotCols.map(dc => ({
            field: dc.field,
            headerName: dc.headerName,
            width: 150,
            sortable: true,
            aggFunc: dc.aggFunc,
            headerClass: 'ug-pivot-header'
        }));

        this._dynamicPivotColumns = newPivotCols;
        this.updateVisibleColumns();
    }

    onValuesModelUpdated(model: ValueColumnModel[]) {
        this.valuesModel = model;
        if (model.length === 0) {
            this._dynamicPivotColumns = [];
            this.updateVisibleColumns();
        }
        this.applyLocalData();
    }

    onSideBarPivotModelUpdated(model: string[]) {
        this.pivotColumns = model;
        if (model.length === 0) {
            this._dynamicPivotColumns = [];
            this.updateVisibleColumns();
        }
        this.applyLocalData();
    }

    onSideBarPivotModeUpdated(enabled: boolean) {
        this.config = { ...this.config, pivotMode: enabled };
        if (!enabled) {
            this._dynamicPivotColumns = [];
            this.updateVisibleColumns();
        }
        this.applyLocalData();
    }

    // --- Save / Import Filters natively to LocalStorage ---

    private loadSavedReportNames() {
        if (!this.isBrowser) return;
        try {
            const stored = localStorage.getItem('ug-saved-reports');
            if (stored) {
                const parsed = JSON.parse(stored);
                this.savedReportNames = Object.keys(parsed);
                this.cdr.markForCheck();
            }
        } catch(e) {}
    }

    handleSaveReport(reportName: string) {
        if (!reportName) return;

        const state: any = {
            activeFilters: {},
            conditionFilters: {}
        };

        // Convert Map<string, Set<any>> to Record<string, any[]>
        if (this.activeFilters.size > 0) {
            for (const [field, selectedSet] of this.activeFilters.entries()) {
                state.activeFilters[field] = Array.from(selectedSet);
            }
        }

        // Convert Map to Object
        if (this.conditionFilters.size > 0) {
            state.conditionFilters = Object.fromEntries(this.conditionFilters);
        }

        if (this.isBrowser) {
            try {
                const stored = localStorage.getItem('ug-saved-reports');
                const reports = stored ? JSON.parse(stored) : {};
                reports[reportName] = state;
                localStorage.setItem('ug-saved-reports', JSON.stringify(reports));
                this.loadSavedReportNames();
                console.log(`Report '${reportName}' saved successfully locally.`);
            } catch (err) {
                console.error('Failed to save report locally.', err);
            }
        }
    }

    handleLoadReport(reportName: string) {
        if (!reportName || !this.isBrowser) return;

        try {
            const stored = localStorage.getItem('ug-saved-reports');
            if (stored) {
                const reports = JSON.parse(stored);
                const data = reports[reportName];
                if (data) {
                    this.applyImportedFilters(data);
                }
            }
        } catch (err) {
            console.error('Error loading report locally.', err);
        }
    }

    private applyImportedFilters(data: any) {
        if (!data) return;
        try {
            // Restore activeFilters (Record -> Map<string, Set>)
            // Important: We create a NEW Map instance to trigger Output/Input change detection
            const newActiveFilters = new Map<string, Set<any>>();
            if (data.activeFilters) {
                Object.keys(data.activeFilters).forEach(field => {
                    newActiveFilters.set(field, new Set(data.activeFilters[field]));
                });
            }
            this.activeFilters = newActiveFilters;

            // Restore conditionFilters (Object -> Map)
            if (data.conditionFilters) {
                this.conditionFilters = new Map(Object.entries(data.conditionFilters));
            } else {
                this.conditionFilters = new Map();
            }

            // Refresh grid
            this.currentPage = 1;
            this.applyLocalData();
            this.cdr.markForCheck();
            console.log('Filters loaded and applied successfully.');
        } catch (err) {
            console.error('Error applying loaded filters:', err);
            alert('Error loading report. Please ensure local storage data is not corrupted.');
        }
    }
}
