import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy, ViewEncapsulation, ChangeDetectorRef, inject, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ColumnToolPanelComponent } from '../column-tool-panel/column-tool-panel.component';
import { FilterToolPanelComponent } from '../filter-tool-panel/filter-tool-panel.component';
import { UltraGridColumn, ValueColumnModel } from '../../models/column.model';
import { ColumnConditionFilter } from '../../models/filter.model';

@Component({
  selector: 'ug-side-bar',
  standalone: true,
  imports: [CommonModule, ColumnToolPanelComponent, FilterToolPanelComponent],
  template: `
    <div class="ug-side-bar-wrapper">
        <!-- Content Area -->
        <div class="ug-side-bar-content" *ngIf="activeTab">
            <div class="ug-side-bar-header">
                <span class="ug-side-bar-title">{{ activeTab === 'columns' ? 'Columns' : 'Filters' }}</span>
                <span class="ug-side-bar-close" (click)="closePanel()">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </span>
            </div>
            
            <div class="ug-side-bar-body">
                <ug-column-tool-panel 
                    *ngIf="activeTab === 'columns'"
                    [columns]="columns"
                    [groupModel]="groupModel"
                    [valuesModel]="valuesModel"
                    [pivotMode]="pivotMode"
                    [pivotColumns]="pivotColumns"
                    (columnsUpdated)="onColumnsChanged($event)"
                    (groupModelChanged)="onGroupModelChanged($event)"
                    (valuesModelChanged)="onValuesModelChanged($event)"
                    (pivotModeChanged)="onPivotModeChanged($event)"
                    (pivotModelChanged)="onPivotModelChanged($event)"
                    (exportExcelClicked)="onExportExcelClicked()">
                </ug-column-tool-panel>

                <ug-filter-tool-panel
                    *ngIf="activeTab === 'filters'"
                    [columns]="columns"
                    [rowData]="rowData"
                    [activeFilters]="activeFilters"
                    [conditionFilters]="conditionFilters"
                    (filterApplied)="onFilterApplied($event)"
                    (conditionFilterChanged)="onConditionFilterChanged($event)"
                    (clearAllFilters)="onClearAllFilters()"
                    (saveReportRequested)="saveReportRequested.emit($event)"
                    (importReportRequested)="importReportRequested.emit($event)">
                </ug-filter-tool-panel>
            </div>
        </div>

        <!-- Toolbar / Tabs -->
        <div class="ug-side-bar-toolbar">
            <div *ngIf="isPanelVisible('columns')" class="ug-side-bar-tab" [class.active]="activeTab === 'columns'" (click)="toggleTab('columns')" title="Columns">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="9" y1="3" x2="9" y2="21"></line>
                </svg>
                <span>Columns</span>
            </div>
            <div *ngIf="isPanelVisible('filters')" class="ug-side-bar-tab" [class.active]="activeTab === 'filters'" (click)="toggleTab('filters')" title="Filters">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon>
                </svg>
                <span>Filters</span>
            </div>
        </div>
    </div>
  `,
  styleUrls: ['./side-bar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None
})
export class SideBarComponent implements OnChanges {
  @Input() columns: UltraGridColumn[] = [];
  @Input() rowData: any[] = [];
  @Input() activeFilters: Map<string, Set<any>> = new Map();
  @Input() conditionFilters: Map<string, ColumnConditionFilter> = new Map();
  @Input() groupModel: string[] = [];
  @Input() valuesModel: ValueColumnModel[] = [];
  @Input() pivotMode: boolean = false;
  @Input() pivotColumns: string[] = [];
  @Input() toolPanels?: ('columns' | 'filters')[] = ['columns', 'filters'];
  @Input() savedReportNames: string[] = []; // Kept for backward compat but no longer used

  @Output() columnsUpdated = new EventEmitter<UltraGridColumn[]>();
  @Output() groupModelUpdated = new EventEmitter<string[]>();
  @Output() valuesModelUpdated = new EventEmitter<ValueColumnModel[]>();
  @Output() pivotModeUpdated = new EventEmitter<boolean>();
  @Output() pivotModelUpdated = new EventEmitter<string[]>();
  @Output() exportExcelClicked = new EventEmitter<void>();
  @Output() filterApplied = new EventEmitter<{ field: string, selected: Set<any> }>();
  @Output() conditionFilterChanged = new EventEmitter<{ field: string, filter: ColumnConditionFilter | null }>();
  @Output() clearAllFilters = new EventEmitter<void>();
  @Output() saveReportRequested = new EventEmitter<any>();
  @Output() importReportRequested = new EventEmitter<any>();

  @Input() activeTab: 'columns' | 'filters' | null = null;
  private cdr = inject(ChangeDetectorRef);

  constructor() {
    console.log('SideBarComponent initialized. activeTab:', this.activeTab);
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['activeTab']) {
      console.log('SideBarComponent activeTab changed to:', this.activeTab);
    }
  }

  toggleTab(tab: 'columns' | 'filters') {
    console.log('Sidebar toggleTab requested:', tab, 'Current:', this.activeTab);
    if (this.activeTab === tab) {
      this.activeTab = null;
    } else {
      this.activeTab = tab;
    }
    this.cdr.markForCheck();
  }

  closePanel() {
    this.activeTab = null;
    this.cdr.markForCheck();
  }

  onColumnsChanged(updatedCols: UltraGridColumn[]) {
    this.columnsUpdated.emit(updatedCols);
  }

  onGroupModelChanged(model: string[]) {
    this.groupModelUpdated.emit(model);
  }

  onExportExcelClicked() {
    this.exportExcelClicked.emit();
  }

  onFilterApplied(event: { field: string, selected: Set<any> }) {
    this.filterApplied.emit(event);
  }

  onClearAllFilters() {
    this.clearAllFilters.emit();
  }

  onConditionFilterChanged(event: { field: string, filter: ColumnConditionFilter | null }) {
    this.conditionFilterChanged.emit(event);
  }

  onValuesModelChanged(model: ValueColumnModel[]) {
    this.valuesModelUpdated.emit(model);
  }

  onPivotModeChanged(enabled: boolean) {
    this.pivotModeUpdated.emit(enabled);
  }

  onPivotModelChanged(model: string[]) {
    this.pivotModelUpdated.emit(model);
  }

  isPanelVisible(panel: 'columns' | 'filters'): boolean {
    if (!this.toolPanels) return true;
    return this.toolPanels.includes(panel);
  }
}
