import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, ViewEncapsulation, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { UltraGridColumn, ValueColumnModel } from '../../models/column.model';

@Component({
  selector: 'ug-column-tool-panel',
  standalone: true,
  imports: [CommonModule, FormsModule, DragDropModule],
  template: `
    <div class="ug-ctp-wrapper" cdkDropListGroup>
      <!-- Pivot Mode Toggle -->
      <div class="ug-ctp-pivot-mode">
        <label class="ug-switch">
          <input type="checkbox" [ngModel]="pivotMode" (ngModelChange)="onPivotModeToggle($event)" />
          <span class="ug-slider round"></span>
        </label>
        <span>Pivot Mode</span>
      </div>

      <!-- Column List Section -->
      <div class="ug-ctp-columns-section">
        <div class="ug-ctp-search">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
          <input type="text" placeholder="Search..." [(ngModel)]="searchQuery" (ngModelChange)="applySearch()" />
        </div>

        <div class="ug-ctp-select-all" style="padding: 8px 12px; border-bottom: 1px solid var(--ug-border-color, #e2e8f0); display: flex; align-items: center; gap: 8px; cursor: pointer;" (click)="toggleAllColumns()">
          <input type="checkbox" [checked]="isAllColumnsSelected()" [indeterminate]="isSomeColumnsSelected() && !isAllColumnsSelected()" style="pointer-events: none;" />
          <span style="font-weight: 500; font-size: 13px;">Select All</span>
        </div>

        <div 
          class="ug-ctp-list" 
          id="colList"
          cdkDropList 
          [cdkDropListData]="displayColumns"
          [cdkDropListConnectedTo]="['groupList', 'valueList', 'pivotList']"
          (cdkDropListDropped)="onDrop($event)">
          <div 
            class="ug-ctp-item" 
            *ngFor="let col of displayColumns" 
            cdkDrag 
            [cdkDragData]="col">
            <input type="checkbox" [checked]="!col.hide" (change)="toggleVisibility(col)" />
            <svg class="ug-drag-handle" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" cdkDragHandle><circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/></svg>
            <span class="ug-ctp-item-name">{{ col.headerName || col.field }}</span>
          </div>
        </div>
      </div>

      <!-- Row Groups -->
      <div class="ug-ctp-group">
        <div class="ug-ctp-group-header">
           <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
           <span>Row Groups</span>
        </div>
        <div 
          class="ug-ctp-dropzone" 
          id="groupList"
          cdkDropList 
          [cdkDropListData]="groupColumns" 
          [cdkDropListConnectedTo]="['colList', 'pivotList', 'valueList']"
          (cdkDropListDropped)="onGroupDrop($event)"
          [class.empty]="groupColumns.length === 0">
          <div *ngIf="groupColumns.length === 0">Drag here to set row groups</div>
          <div class="ug-ctp-item" *ngFor="let col of groupColumns" cdkDrag [cdkDragData]="col">
            <svg class="ug-drag-handle" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" cdkDragHandle><circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/></svg>
            <span class="ug-ctp-item-name">{{ col.headerName || col.field }}</span>
            <span class="ug-ctp-remove" (click)="removeGroup(col)" style="margin-left:auto;cursor:pointer;">&times;</span>
          </div>
        </div>
      </div>

      <!-- Pivot Columns -->
      <div class="ug-ctp-group" *ngIf="pivotMode">
        <div class="ug-ctp-group-header">
           <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12H3"/></svg>
           <span>Pivot Columns</span>
        </div>
        <div 
          class="ug-ctp-dropzone" 
          id="pivotList"
          cdkDropList 
          [cdkDropListData]="pivotColumnsInternal" 
          [cdkDropListConnectedTo]="['colList', 'groupList', 'valueList']"
          (cdkDropListDropped)="onPivotDrop($event)"
          [class.empty]="pivotColumnsInternal.length === 0">
          <div *ngIf="pivotColumnsInternal.length === 0">Drag here to pivot</div>
          <div class="ug-ctp-item" *ngFor="let col of pivotColumnsInternal" cdkDrag [cdkDragData]="col">
            <svg class="ug-drag-handle" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" cdkDragHandle><circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/></svg>
            <span class="ug-ctp-item-name">{{ col.headerName || col.field }}</span>
            <span class="ug-ctp-remove" (click)="removePivot(col)" style="margin-left:auto;cursor:pointer;">&times;</span>
          </div>
        </div>
      </div>

      <!-- Values -->
      <div class="ug-ctp-group">
        <div class="ug-ctp-group-header">
           <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="4 7 4 4 20 4 20 7"></polyline><line x1="9" y1="20" x2="15" y2="20"></line><line x1="12" y1="4" x2="12" y2="20"></line></svg>
           <span>Values</span>
        </div>
        <div 
          class="ug-ctp-dropzone" 
          id="valueList"
          cdkDropList 
          [cdkDropListData]="valueColumns" 
          [cdkDropListConnectedTo]="['colList', 'groupList', 'pivotList']"
          (cdkDropListDropped)="onValueDrop($event)"
          [class.empty]="valueColumns.length === 0">
          <div *ngIf="valueColumns.length === 0">Drag here to aggregate</div>
          <div class="ug-ctp-item" *ngFor="let vCol of valueColumns" cdkDrag [cdkDragData]="vCol">
            <svg class="ug-drag-handle" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" cdkDragHandle><circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/></svg>
            <div class="ug-ctp-agg-selector" (click)="toggleAggDropdown(vCol.field)">
              <span class="ug-ctp-item-name"><b>{{ vCol.aggFunc }}</b>({{ getColumnHeader(vCol.field) }})</span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </div>
            <span class="ug-ctp-remove" (click)="removeValue(vCol.field)" style="margin-left:auto;cursor:pointer;">&times;</span>
            
            <!-- Dropdown Menu -->
            <div class="ug-ctp-agg-menu" *ngIf="openDropdownField === vCol.field">
               <div class="ug-ctp-agg-option" [class.selected]="vCol.aggFunc === 'sum'" (click)="setAggFunc(vCol, 'sum')">sum</div>
               <div class="ug-ctp-agg-option" [class.selected]="vCol.aggFunc === 'min'" (click)="setAggFunc(vCol, 'min')">min</div>
               <div class="ug-ctp-agg-option" [class.selected]="vCol.aggFunc === 'max'" (click)="setAggFunc(vCol, 'max')">max</div>
               <div class="ug-ctp-agg-option" [class.selected]="vCol.aggFunc === 'count'" (click)="setAggFunc(vCol, 'count')">count</div>
               <div class="ug-ctp-agg-option" [class.selected]="vCol.aggFunc === 'avg'" (click)="setAggFunc(vCol, 'avg')">avg</div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Export Section -->
      <div class="ug-ctp-group" style="padding: 15px; text-align: center; border-top: 1px solid #e2e8f0; margin-top: auto;">
        <button 
          style="padding: 10px 16px; width: 100%; background: #2196f3; color: white; border: none; border-radius: 4px; font-weight: 500; cursor: pointer; display: flex; justify-content: center; align-items: center; gap: 8px;"
          (click)="exportExcelClicked.emit()">
          <svg fill="currentColor" width="16" height="16" viewBox="0 0 24 24"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>
          Export Excel
        </button>
      </div>
    </div>
  `,
  styleUrls: ['./column-tool-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None
})
export class ColumnToolPanelComponent implements OnChanges {
  @Input() columns: UltraGridColumn[] = [];
  @Input() groupModel: string[] = [];
  @Input() valuesModel: ValueColumnModel[] = [];
  @Input() pivotMode: boolean = false;
  @Input() pivotColumns: string[] = [];
  @Output() columnsUpdated = new EventEmitter<UltraGridColumn[]>();
  @Output() groupModelChanged = new EventEmitter<string[]>();
  @Output() valuesModelChanged = new EventEmitter<ValueColumnModel[]>();
  @Output() pivotModeChanged = new EventEmitter<boolean>();
  @Output() pivotModelChanged = new EventEmitter<string[]>();
  @Output() exportExcelClicked = new EventEmitter<void>();

  displayColumns: UltraGridColumn[] = [];
  groupColumns: UltraGridColumn[] = [];
  valueColumns: ValueColumnModel[] = [];
  pivotColumnsInternal: UltraGridColumn[] = [];
  searchQuery: string = '';
  openDropdownField: string | null = null;

  ngOnChanges(changes: SimpleChanges) {
    if (changes['columns']) {
      this.applySearch();
    }
    // Reconstruct groupColumns from persisted groupModel
    if (changes['columns'] || changes['groupModel']) {
      this.rebuildGroupColumns();
    }
    // Reconstruct valueColumns from persisted valuesModel
    if (changes['columns'] || changes['valuesModel']) {
      this.rebuildValueColumns();
    }
    // Reconstruct pivotColumns from persisted pivotModel
    if (changes['columns'] || changes['pivotColumns']) {
      this.rebuildPivotColumns();
    }
  }

  onPivotModeToggle(enabled: boolean) {
    this.pivotModeChanged.emit(enabled);
  }

  private rebuildPivotColumns() {
    if (this.pivotColumns.length === 0) {
      this.pivotColumnsInternal = [];
      return;
    }
    this.pivotColumnsInternal = this.pivotColumns
      .map(field => this.columns.find(c => c.field === field))
      .filter((c): c is UltraGridColumn => !!c);
  }

  private rebuildGroupColumns() {
    if (this.groupModel.length === 0) {
      this.groupColumns = [];
      return;
    }
    // Map field names back to column definitions, preserving order
    this.groupColumns = this.groupModel
      .map(field => this.columns.find(c => c.field === field))
      .filter((c): c is UltraGridColumn => !!c);
  }

  getColumnHeader(field: string): string {
    const col = this.columns.find(c => c.field === field);
    return col ? (col.headerName || col.field) : field;
  }

  applySearch() {
    if (!this.searchQuery) {
      this.displayColumns = [...this.columns];
    } else {
      const q = this.searchQuery.toLowerCase();
      this.displayColumns = this.columns.filter(c => {
        const name = (c.headerName || c.field).toLowerCase();
        return name.includes(q);
      });
    }
  }

  toggleVisibility(col: UltraGridColumn) {
    // Determine the original index in the main array
    const realIdx = this.columns.findIndex(c => c.field === col.field);
    if (realIdx > -1) {
      const newCols = [...this.columns];
      newCols[realIdx] = { ...newCols[realIdx], hide: !newCols[realIdx].hide };
      this.columnsUpdated.emit(newCols);
    }
  }

  isAllColumnsSelected(): boolean {
    if (!this.displayColumns || this.displayColumns.length === 0) return false;
    return this.displayColumns.every(c => !c.hide);
  }

  isSomeColumnsSelected(): boolean {
    if (!this.displayColumns || this.displayColumns.length === 0) return false;
    return this.displayColumns.some(c => !c.hide);
  }

  toggleAllColumns() {
    const targetState = !this.isAllColumnsSelected(); // if all selected, deselect. else select.
    const newCols = [...this.columns];
    const displayFields = new Set(this.displayColumns.map(c => c.field));
    
    for (let i = 0; i < newCols.length; i++) {
        if (displayFields.has(newCols[i].field)) {
            newCols[i] = { ...newCols[i], hide: !targetState };
        }
    }
    
    this.columnsUpdated.emit(newCols);
  }

  onDrop(event: CdkDragDrop<UltraGridColumn[]>) {
    if (this.searchQuery) return; // Drag/drop while searching is complex, ignoring for MVP

    if (event.previousContainer === event.container) {
      const newCols = [...this.columns];
      moveItemInArray(newCols, event.previousIndex, event.currentIndex);
      this.columnsUpdated.emit(newCols);
    }
  }

  onGroupDrop(event: CdkDragDrop<UltraGridColumn[]>) {
    if (event.previousContainer === event.container) {
      const newGrp = [...this.groupColumns];
      moveItemInArray(newGrp, event.previousIndex, event.currentIndex);
      this.groupColumns = newGrp;
    } else {
      const col = event.previousContainer.data[event.previousIndex];
      // Prevent duplicate groupings
      if (this.groupColumns.find(c => c.field === col.field)) return;

      const newGrp = [...this.groupColumns];
      newGrp.splice(event.currentIndex, 0, col);
      this.groupColumns = newGrp;
    }
    this.emitGroupChange();
  }

  removeGroup(col: UltraGridColumn) {
    this.groupColumns = this.groupColumns.filter(c => c !== col);
    this.emitGroupChange();
  }

  private emitGroupChange() {
    this.groupModelChanged.emit(this.groupColumns.map(c => c.field));
  }

  private rebuildValueColumns() {
    this.valueColumns = [...this.valuesModel];
  }

  onValueDrop(event: CdkDragDrop<any[]>) {
    if (event.previousContainer === event.container) {
      const newVals = [...this.valueColumns];
      moveItemInArray(newVals, event.previousIndex, event.currentIndex);
      this.valueColumns = newVals;
    } else {
      const col = event.previousContainer.data[event.previousIndex] as UltraGridColumn;
      // Prevent duplicate
      if (this.valueColumns.find(c => c.field === col.field)) return;
      const newVals = [...this.valueColumns];
      newVals.splice(event.currentIndex, 0, { field: col.field, aggFunc: 'sum' });
      this.valueColumns = newVals;
    }
    this.emitValuesChange();
  }

  removeValue(field: string) {
    this.valueColumns = this.valueColumns.filter(c => c.field !== field);
    this.emitValuesChange();
  }

  toggleAggDropdown(field: string) {
    if (this.openDropdownField === field) {
      this.openDropdownField = null;
    } else {
      this.openDropdownField = field;
    }
  }

  setAggFunc(vCol: ValueColumnModel, func: 'sum' | 'min' | 'max' | 'count' | 'avg') {
    vCol.aggFunc = func;
    this.openDropdownField = null;
    this.emitValuesChange();
  }

  onPivotDrop(event: CdkDragDrop<UltraGridColumn[]>) {
    if (event.previousContainer === event.container) {
      const newPiv = [...this.pivotColumnsInternal];
      moveItemInArray(newPiv, event.previousIndex, event.currentIndex);
      this.pivotColumnsInternal = newPiv;
    } else {
      const col = event.previousContainer.data[event.previousIndex];
      // Prevent duplicate
      if (this.pivotColumnsInternal.find(c => c.field === col.field)) return;

      const newPiv = [...this.pivotColumnsInternal];
      newPiv.splice(event.currentIndex, 0, col);
      this.pivotColumnsInternal = newPiv;
    }
    this.emitPivotChange();
  }

  removePivot(col: UltraGridColumn) {
    this.pivotColumnsInternal = this.pivotColumnsInternal.filter(c => c !== col);
    this.emitPivotChange();
  }

  private emitPivotChange() {
    this.pivotModelChanged.emit(this.pivotColumnsInternal.map(c => c.field));
  }

  private emitValuesChange() {
    this.valuesModelChanged.emit([...this.valueColumns]);
  }
}
