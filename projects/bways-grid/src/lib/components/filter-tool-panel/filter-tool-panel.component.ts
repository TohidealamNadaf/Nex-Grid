import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, ChangeDetectionStrategy, ViewEncapsulation, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { UltraGridColumn } from '../../models/column.model';
import { FilterConditionType, JoinOperator, ColumnConditionFilter } from '../../models/filter.model';

const TEXT_FILTER_OPTIONS: { value: FilterConditionType; label: string }[] = [
    { value: 'contains', label: 'Contains' },
    { value: 'notContains', label: 'Not Contains' },
    { value: 'equals', label: 'Equals' },
    { value: 'notEqual', label: 'Not Equal' },
    { value: 'startsWith', label: 'Starts With' },
    { value: 'endsWith', label: 'Ends With' },
    { value: 'blank', label: 'Blank' },
    { value: 'notBlank', label: 'Not Blank' }
];

const NUMBER_FILTER_OPTIONS: { value: FilterConditionType; label: string }[] = [
    { value: 'equals', label: 'Equals' },
    { value: 'notEqual', label: 'Not Equal' },
    { value: 'greaterThan', label: 'Greater Than' },
    { value: 'greaterThanOrEqual', label: 'Greater Than or Equal' },
    { value: 'lessThan', label: 'Less Than' },
    { value: 'lessThanOrEqual', label: 'Less Than or Equal' },
    { value: 'inRange', label: 'In Range' },
    { value: 'blank', label: 'Blank' },
    { value: 'notBlank', label: 'Not Blank' }
];

interface FilterSection {
    column: UltraGridColumn;
    expanded: boolean;
    searchQuery: string;
    uniqueValues: any[];
    displayValues: any[];
    selectedValues: Set<any>;
    hasActiveFilter: boolean;
    // Condition filter state
    filterOptions: { value: FilterConditionType; label: string }[];
    cond1Type: FilterConditionType;
    cond1Value: string;
    condOperator: JoinOperator;
    cond2Type: FilterConditionType;
    cond2Value: string;
    cond2ValueTo: string; // For inRange
    cond1ValueTo: string; // For inRange on condition 1
    hasConditionFilter: boolean;
}

@Component({
    selector: 'ug-filter-tool-panel',
    standalone: true,
    imports: [CommonModule, FormsModule, ScrollingModule],
    template: `
    <div class="ug-ftp-wrapper">
        <!-- Global Toolbar -->
        <div class="ug-ftp-toolbar">
            <button class="ug-ftp-btn" (click)="expandAll()" title="Expand All">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
                Expand All
            </button>
            <button class="ug-ftp-btn" (click)="collapseAll()" title="Collapse All">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
                Collapse All
            </button>
            <button class="ug-ftp-btn ug-ftp-btn-clear" (click)="onClearAll()" title="Clear All Filters" [disabled]="!hasAnyActiveFilter">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                Clear All
            </button>
            
            <div style="flex: 1"></div>

            <button class="ug-ftp-btn" (click)="onSaveReportPrompt()" title="Save Filters as Report">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
                Save
            </button>

            <button class="ug-ftp-btn" (click)="onImportReport()" title="Import Saved Report">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                Import
            </button>
        </div>

        <!-- Column Filter Sections -->
        <div class="ug-ftp-sections">
            <div class="ug-ftp-section" *ngFor="let section of sections; trackBy: trackByField">
                <!-- Section Header (Accordion) -->
                <div class="ug-ftp-section-header" (click)="toggleSection(section)" [class.active-filter]="section.hasActiveFilter || section.hasConditionFilter">
                    <svg class="ug-ftp-caret" [class.expanded]="section.expanded" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                        <polyline points="9 18 15 12 9 6"></polyline>
                    </svg>
                    <span class="ug-ftp-section-title">{{ section.column.headerName || section.column.field }}</span>
                    <span class="ug-ftp-active-dot" *ngIf="section.hasActiveFilter || section.hasConditionFilter" title="Filter active"></span>
                </div>

                <!-- Section Body (Expanded) -->
                <div class="ug-ftp-section-body" *ngIf="section.expanded">

                    <!-- ======= CONDITION FILTER ======= -->
                    <div class="ug-ftp-condition-block">
                        <!-- Condition 1 -->
                        <select class="ug-ftp-cond-select" [(ngModel)]="section.cond1Type" (ngModelChange)="onConditionChanged(section)">
                            <option *ngFor="let opt of section.filterOptions" [ngValue]="opt.value">{{ opt.label }}</option>
                        </select>
                        <input *ngIf="section.cond1Type !== 'blank' && section.cond1Type !== 'notBlank'"
                            class="ug-ftp-cond-input"
                            type="text"
                            placeholder="Filter value..."
                            [(ngModel)]="section.cond1Value"
                            (ngModelChange)="onConditionChanged(section)" />
                        
                        <!-- In Range second value for Condition 1 -->
                        <input *ngIf="section.cond1Type === 'inRange'"
                            class="ug-ftp-cond-input"
                            type="text"
                            placeholder="To value..."
                            [(ngModel)]="section.cond1ValueTo"
                            (ngModelChange)="onConditionChanged(section)" />

                        <!-- AND / OR Toggle -->
                        <div class="ug-ftp-operator-row">
                            <label class="ug-ftp-radio">
                                <input type="radio" name="op_{{section.column.field}}" value="AND" [(ngModel)]="section.condOperator" (ngModelChange)="onConditionChanged(section)" />
                                AND
                            </label>
                            <label class="ug-ftp-radio">
                                <input type="radio" name="op_{{section.column.field}}" value="OR" [(ngModel)]="section.condOperator" (ngModelChange)="onConditionChanged(section)" />
                                OR
                            </label>
                        </div>

                        <!-- Condition 2 -->
                        <select class="ug-ftp-cond-select" [(ngModel)]="section.cond2Type" (ngModelChange)="onConditionChanged(section)">
                            <option *ngFor="let opt of section.filterOptions" [ngValue]="opt.value">{{ opt.label }}</option>
                        </select>
                        <input *ngIf="section.cond2Type !== 'blank' && section.cond2Type !== 'notBlank'"
                            class="ug-ftp-cond-input"
                            type="text"
                            placeholder="Filter value..."
                            [(ngModel)]="section.cond2Value"
                            (ngModelChange)="onConditionChanged(section)" />

                        <!-- In Range second value -->
                        <input *ngIf="section.cond2Type === 'inRange'"
                            class="ug-ftp-cond-input"
                            type="text"
                            placeholder="To value..."
                            [(ngModel)]="section.cond2ValueTo"
                            (ngModelChange)="onConditionChanged(section)" />
                    </div>

                    <!-- ======= SET FILTER (Checkboxes) ======= -->
                    <div class="ug-ftp-search">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
                        <input type="text" placeholder="Search..." [(ngModel)]="section.searchQuery" (ngModelChange)="onSectionSearch(section)" />
                    </div>

                    <label class="ug-ftp-item ug-ftp-select-all">
                        <input type="checkbox" [checked]="isSectionAllSelected(section)" (change)="toggleSectionAll(section)" />
                        <span>(Select All)</span>
                    </label>

                    <div class="ug-ftp-values">
                        <cdk-virtual-scroll-viewport itemSize="28" class="ug-ftp-viewport">
                            <label class="ug-ftp-item" *cdkVirtualFor="let val of section.displayValues">
                                <input type="checkbox" [checked]="section.selectedValues.has(val)" (change)="toggleValue(section, val)" />
                                <span>{{ val === null || val === undefined || val === '' ? '(Blanks)' : val }}</span>
                            </label>
                        </cdk-virtual-scroll-viewport>
                        <div class="ug-ftp-empty" *ngIf="section.displayValues.length === 0">
                            No values found
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
    `,
    styleUrls: ['./filter-tool-panel.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    encapsulation: ViewEncapsulation.None
})
export class FilterToolPanelComponent implements OnChanges {
    @Input() columns: UltraGridColumn[] = [];
    @Input() rowData: any[] = [];
    @Input() activeFilters: Map<string, Set<any>> = new Map();
    @Input() conditionFilters: Map<string, ColumnConditionFilter> = new Map();

    @Output() filterApplied = new EventEmitter<{ field: string, selected: Set<any> }>();
    @Output() conditionFilterChanged = new EventEmitter<{ field: string, filter: ColumnConditionFilter | null }>();
    @Output() clearAllFilters = new EventEmitter<void>();
    @Output() saveReportRequested = new EventEmitter<any>();
    @Output() importReportRequested = new EventEmitter<any>();

    sections: FilterSection[] = [];
    private _loadedFields = new Set<string>();

    constructor(private cdr: ChangeDetectorRef) { }

    get hasAnyActiveFilter(): boolean {
        return this.sections.some(s => s.hasActiveFilter || s.hasConditionFilter);
    }

    ngOnChanges(changes: SimpleChanges) {
        if (changes['columns']) {
            this.buildSections();
        }

        if (changes['activeFilters']) {
            this.syncActiveFilters();
        }

        if (changes['conditionFilters']) {
            this.syncConditionFilters();
        }

        if (changes['rowData'] && !changes['rowData'].firstChange) {
            this._loadedFields.clear();
            this.sections.forEach(s => {
                if (s.expanded) {
                    this.ensureSectionLoaded(s);
                }
            });
        }
    }

    private buildSections() {
        const oldStateMap = new Map<string, FilterSection>();
        for (const s of this.sections) {
            oldStateMap.set(s.column.field, s);
        }

        this._loadedFields.clear();

        this.sections = this.columns
            .map(col => {
                const existing = this.activeFilters.get(col.field);
                const hasActive = !!existing && existing.size > 0;
                const old = oldStateMap.get(col.field);

                // Auto-detect if column is numeric from first non-null value
                const isNumeric = this.detectNumericColumn(col.field);
                const filterOptions = isNumeric ? NUMBER_FILTER_OPTIONS : TEXT_FILTER_OPTIONS;

                const section: FilterSection = {
                    column: col,
                    expanded: old ? old.expanded : false,
                    searchQuery: old ? old.searchQuery : '',
                    uniqueValues: [],
                    displayValues: [],
                    selectedValues: new Set(),
                    hasActiveFilter: hasActive,
                    filterOptions: filterOptions,
                    cond1Type: old ? old.cond1Type : (isNumeric ? 'equals' : 'contains'),
                    cond1Value: old ? old.cond1Value : '',
                    cond1ValueTo: old ? old.cond1ValueTo : '',
                    condOperator: old ? old.condOperator : 'AND',
                    cond2Type: old ? old.cond2Type : (isNumeric ? 'equals' : 'contains'),
                    cond2Value: old ? old.cond2Value : '',
                    cond2ValueTo: old ? old.cond2ValueTo : '',
                    hasConditionFilter: old ? old.hasConditionFilter : false
                };

                if (section.expanded) {
                    this.ensureSectionLoaded(section);
                }

                return section;
            });
    }

    private detectNumericColumn(field: string): boolean {
        // Sample first 10 non-null values to detect type
        let count = 0;
        for (let i = 0; i < this.rowData.length && count < 10; i++) {
            const val = this.rowData[i][field];
            if (val !== null && val !== undefined && val !== '') {
                if (typeof val === 'number') return true;
                // Check if string looks like a number (but not "$..." formatted)
                const str = String(val);
                if (str.startsWith('$')) {
                    // Currency — treat as number
                    const numPart = str.replace(/[$,]/g, '');
                    if (!isNaN(Number(numPart))) return true;
                }
                if (!isNaN(Number(str))) return true;
                count++;
                if (count >= 3) return false; // 3 non-numeric strings = text column
            }
        }
        return false;
    }

    private ensureSectionLoaded(section: FilterSection) {
        if (this._loadedFields.has(section.column.field)) return;
        this._loadedFields.add(section.column.field);

        const field = section.column.field;
        const uniqueSet = new Set<any>();

        for (let i = 0; i < this.rowData.length; i++) {
            uniqueSet.add(this.rowData[i][field]);
        }

        section.uniqueValues = Array.from(uniqueSet).sort((a, b) => {
            if (a === null || a === undefined || a === '') return -1;
            if (b === null || b === undefined || b === '') return 1;
            return a > b ? 1 : -1;
        });

        const existing = this.activeFilters.get(field);
        if (existing && existing.size > 0) {
            section.selectedValues = new Set(existing);
        } else {
            section.selectedValues = new Set(section.uniqueValues);
        }

        section.displayValues = [...section.uniqueValues];

        if (section.searchQuery) {
            this.applySearchOnSection(section);
        }
    }

    private syncActiveFilters() {
        for (const section of this.sections) {
            const existing = this.activeFilters.get(section.column.field);
            const hasActive = !!existing && existing.size > 0;
            section.hasActiveFilter = hasActive;

            if (this._loadedFields.has(section.column.field)) {
                if (hasActive) {
                    section.selectedValues = new Set(existing);
                } else {
                    section.selectedValues = new Set(section.uniqueValues);
                }
            }
        }
        this.cdr.markForCheck();
    }

    private syncConditionFilters() {
        for (const section of this.sections) {
            const filter = this.conditionFilters.get(section.column.field);
            if (filter) {
                section.cond1Type = filter.condition1.type;
                section.cond1Value = filter.condition1.value || '';
                section.cond1ValueTo = filter.condition1.valueTo || '';
                section.condOperator = filter.operator;
                if (filter.condition2) {
                    section.cond2Type = filter.condition2.type;
                    section.cond2Value = filter.condition2.value || '';
                    section.cond2ValueTo = filter.condition2.valueTo || '';
                } else {
                    section.cond2Value = '';
                    section.cond2ValueTo = '';
                }
                section.hasConditionFilter = true;
            } else {
                section.hasConditionFilter = false;
                // Don't necessarily reset values to avoid flickering if user is typing
            }
        }
        this.cdr.markForCheck();
    }

    // --- Condition Filter Logic ---

    onConditionChanged(section: FilterSection) {
        const hasCond1 = section.cond1Type === 'blank' || section.cond1Type === 'notBlank' ||
            (section.cond1Value.trim() !== '' && (section.cond1Type !== 'inRange' || section.cond1ValueTo.trim() !== ''));
        const hasCond2 = section.cond2Type === 'blank' || section.cond2Type === 'notBlank' ||
            (section.cond2Value.trim() !== '' && (section.cond2Type !== 'inRange' || section.cond2ValueTo.trim() !== ''));

        if (!hasCond1 && !hasCond2) {
            section.hasConditionFilter = false;
            this.conditionFilterChanged.emit({ field: section.column.field, filter: null });
            return;
        }

        section.hasConditionFilter = true;

        const filter: ColumnConditionFilter = {
            condition1: { type: section.cond1Type, value: section.cond1Value, valueTo: section.cond1ValueTo },
            operator: section.condOperator,
            condition2: hasCond2 ? { type: section.cond2Type, value: section.cond2Value, valueTo: section.cond2ValueTo } : undefined
        };

        this.conditionFilterChanged.emit({ field: section.column.field, filter });
    }

    // --- Accordion Controls ---

    toggleSection(section: FilterSection) {
        section.expanded = !section.expanded;
        if (section.expanded) {
            this.ensureSectionLoaded(section);
        }
    }

    expandAll() {
        this.sections.forEach(s => {
            s.expanded = true;
            this.ensureSectionLoaded(s);
        });
    }

    collapseAll() {
        this.sections.forEach(s => s.expanded = false);
    }

    // --- Search ---

    onSectionSearch(section: FilterSection) {
        this.applySearchOnSection(section);
    }

    private applySearchOnSection(section: FilterSection) {
        if (!section.searchQuery) {
            section.displayValues = [...section.uniqueValues];
        } else {
            const q = section.searchQuery.toLowerCase();
            section.displayValues = section.uniqueValues.filter(v =>
                String(v).toLowerCase().includes(q)
            );
        }
    }

    // --- Checkbox Logic ---

    isSectionAllSelected(section: FilterSection): boolean {
        if (section.displayValues.length === 0) return false;
        return section.displayValues.every(v => section.selectedValues.has(v));
    }

    toggleSectionAll(section: FilterSection) {
        const targetState = !this.isSectionAllSelected(section);
        if (targetState) {
            section.displayValues.forEach(v => section.selectedValues.add(v));
        } else {
            section.displayValues.forEach(v => section.selectedValues.delete(v));
        }
        this.emitFilter(section);
    }

    toggleValue(section: FilterSection, val: any) {
        if (section.selectedValues.has(val)) {
            section.selectedValues.delete(val);
        } else {
            section.selectedValues.add(val);
        }
        this.emitFilter(section);
    }

    private emitFilter(section: FilterSection) {
        let isAllSelected = true;
        for (const v of section.uniqueValues) {
            if (!section.selectedValues.has(v)) {
                isAllSelected = false;
                break;
            }
        }

        section.hasActiveFilter = !isAllSelected;

        const finalSet = isAllSelected ? new Set<any>() : new Set(section.selectedValues);
        this.filterApplied.emit({ field: section.column.field, selected: finalSet });
    }

    // --- Clear All ---

    onClearAll() {
        for (const section of this.sections) {
            if (this._loadedFields.has(section.column.field)) {
                section.selectedValues = new Set(section.uniqueValues);
                section.displayValues = [...section.uniqueValues];
            }
            section.hasActiveFilter = false;
            section.searchQuery = '';
            // Reset condition filters
            section.cond1Value = '';
            section.cond2Value = '';
            section.cond2ValueTo = '';
            section.cond1ValueTo = '';
            section.hasConditionFilter = false;
        }
        this.clearAllFilters.emit();
    }

    trackByField(index: number, section: FilterSection): string {
        return section.column.field;
    }

    onSaveReportPrompt() {
        const name = prompt('Enter a name for this report:');
        if (name && name.trim()) {
            const reportObj: any = {
                reportName: name.trim(),
                activeFilters: {} as Record<string, any[]>,
                conditionFilters: {} as Record<string, ColumnConditionFilter>
            };

            // Convert Map<string, Set<any>> to Record<string, any[]>
            if (this.activeFilters.size > 0) {
                for (const [field, selectedSet] of this.activeFilters.entries()) {
                    reportObj.activeFilters[field] = Array.from(selectedSet);
                }
            }

            // Convert Map to Object
            if (this.conditionFilters.size > 0) {
                reportObj.conditionFilters = Object.fromEntries(this.conditionFilters);
            }

            this.saveReportRequested.emit(reportObj);
        }
    }

    onImportReport() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (event: any) => {
            const file = event.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (e: any) => {
                try {
                    const reportData = JSON.parse(e.target.result);
                    this.importReportRequested.emit(reportData);
                } catch (err) {
                    alert('Invalid JSON file. Please select a valid report file.');
                    console.error('Failed to parse imported report JSON:', err);
                }
            };
            reader.readAsText(file);
        };
        input.click();
    }
}
