import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { UltraGridColumn } from '../../models/column.model';
import { ColumnResizeDirective } from '../../directives/column-resize.directive';

@Component({
  selector: 'ug-header',
  standalone: true,
  imports: [CommonModule, DragDropModule, ColumnResizeDirective],
  template: `
    <div class="ug-header-row" cdkDropList cdkDropListOrientation="horizontal" (cdkDropListDropped)="onColumnDrop($event)">
      <div 
        class="ug-header-cell" 
        *ngFor="let col of columns; let isLast = last" 
        cdkDrag
        [style.width.px]="col.width || 200"
        [style.min-width.px]="col.minWidth"
        [style.max-width.px]="col.maxWidth"
        [class.ug-cell-hide]="col.hide"
        [class.ug-pinned-left]="col.pinned === 'left'"
        [class.ug-pinned-right]="col.pinned === 'right'"
        [style.left.px]="col._leftOffset"
        [style.right.px]="col._rightOffset"
        [style.flex-grow]="isLast ? 1 : 0"
      >
        <div class="ug-header-checkbox" *ngIf="col.headerCheckboxSelection" (click)="onHeaderCheckboxClick($event)">
           <input type="checkbox" [checked]="isAllSelected" />
        </div>

        <div class="ug-header-cell-label" (click)="col.sortable !== false ? onSort(col) : null" [class.sortable]="col.sortable !== false">
          <span>{{ col.headerName || col.field }}</span>
          
          <div class="ug-sort-icon" *ngIf="col.sortable !== false && getSortDirection(col.field)">
            <svg *ngIf="getSortDirection(col.field) === 'desc'" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><polyline points="19 12 12 19 5 12"></polyline></svg>
            <svg *ngIf="getSortDirection(col.field) === 'asc'" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline></svg>
          </div>
        </div>

        <div class="ug-header-filter-icon" *ngIf="col.field !== 'ag-Grid-AutoColumn'" (click)="onFilterClick(col, $event)">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg>
        </div>

        <div class="ug-header-menu-icon" *ngIf="col.field !== 'ag-Grid-AutoColumn'" (click)="onMenuClick(col, $event)">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="5" r="1"></circle><circle cx="12" cy="19" r="1"></circle></svg>
        </div>

        <div class="ug-header-divider" *ngIf="!isLast"></div>

        <div 
          *ngIf="col.resizable !== false"
          class="ug-resize-handle" 
          [class.ug-hide-resizer]="isLast"
          [ugColumnResize]="col.field" 
          (resizeEnd)="onResize($event)"
          (click)="$event.stopPropagation()">
        </div>
      </div>
    </div>
  `,
  styles: [`
    ug-header {
      display: block;
      background-color: var(--ug-header-bg);
      border-bottom: 1px solid var(--ug-border-color);
      position: sticky;
      top: 0;
      z-index: 10;
      color: var(--ug-header-color);
      font-weight: var(--ug-header-font-weight);
      overflow: hidden;
    }
    .ug-header-row {
      display: inline-flex;
      min-width: 100%;
      height: 48px;
    }
    .ug-header-cell {
      display: flex;
      align-items: center;
      padding: 0 0 0 16px;
      box-sizing: border-box;
      position: relative;
      user-select: none;
      background-color: var(--ug-header-bg);
      transition: background-color 0.2s;
      flex-shrink: 0;
      flex-grow: 0; /* Default to 0, overridden by inline style for last column */
    }
    .ug-header-cell:hover {
      background-color: var(--ug-header-hover-bg);
    }
    .ug-pinned-left {
      position: sticky;
      z-index: 2;
      border-right: 1px solid var(--ug-border-color);
      background-color: var(--ug-pinned-header-bg, var(--ug-header-bg));
      backdrop-filter: var(--ug-pinned-blur, none);
    }
    .ug-pinned-right {
      position: sticky;
      z-index: 2;
      border-left: 1px solid var(--ug-border-color);
      background-color: var(--ug-pinned-header-bg, var(--ug-header-bg));
      backdrop-filter: var(--ug-pinned-blur, none);
    }
    .ug-header-cell.ug-pinned-left:hover,
    .ug-header-cell.ug-pinned-right:hover {
      background-color: var(--ug-pinned-header-hover-bg, var(--ug-header-hover-bg));
    }
    .ug-header-checkbox {
      margin-right: 12px;
      display: flex;
      align-items: center;
    }
    .ug-header-checkbox input[type="checkbox"] {
      width: 16px;
      height: 16px;
      cursor: pointer;
      accent-color: var(--ug-primary-color);
    }
    .ug-header-cell-label {
      flex: 1;
      display: flex;
      align-items: center;
      overflow: hidden;
      white-space: nowrap;
      height: 100%;
    }
    .ug-header-cell-label.sortable {
      cursor: pointer;
    }
    .ug-header-cell-label span {
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ug-sort-icon {
      margin-left: 6px;
      display: flex;
      align-items: center;
      color: var(--ug-icon-color);
    }
    .ug-header-menu-icon, .ug-header-filter-icon {
      padding: 0 4px;
      cursor: pointer;
      color: var(--ug-icon-color);
      display: flex;
      align-items: center;
      opacity: 0;
      transition: opacity 0.2s;
    }
    .ug-header-menu-icon {
       padding-right: 8px; 
    }
    .ug-header-cell:hover .ug-header-menu-icon,
    .ug-header-cell:hover .ug-header-filter-icon {
      opacity: 1;
    }
    .ug-header-divider {
      width: 1px;
      height: 50%;
      background-color: var(--ug-border-color);
      margin-right: 2px;
    }
    .ug-resize-handle {
      position: absolute;
      right: 0;
      top: 0;
      bottom: 0;
      width: 5px;
      cursor: col-resize;
      background-color: transparent;
      z-index: 1;
    }
    .ug-resize-handle:hover, .ug-resize-handle:active {
      background-color: var(--ug-primary-color);
    }
    .ug-hide-resizer {
      display: none !important;
    }
    .cdk-drag-preview {
      box-sizing: border-box;
      background-color: var(--ug-header-bg);
      border: 1px solid var(--ug-border-color);
      box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
      display: flex;
      align-items: center;
      padding: 0 16px;
      font-weight: var(--ug-header-font-weight);
      color: var(--ug-header-color);
      font-size: var(--ug-font-size);
      font-family: var(--ug-font-family);
    }
    .cdk-drag-placeholder {
      opacity: 0.3;
    }
    .cdk-drag-animating {
      transition: transform 250ms cubic-bezier(0, 0, 0.2, 1);
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None
})
export class HeaderComponent {
  @Input() columns: UltraGridColumn[] = [];
  @Input() sortModel: { field: string, direction: 'asc' | 'desc' }[] = [];
  @Input() isAllSelected: boolean = false;

  @Output() sortChanged = new EventEmitter<{ field: string, direction: 'asc' | 'desc' | null }>();
  @Output() columnsReordered = new EventEmitter<UltraGridColumn[]>();
  @Output() columnResized = new EventEmitter<{ field: string, width: number }>();
  @Output() headerCheckboxClicked = new EventEmitter<boolean>();
  @Output() menuClicked = new EventEmitter<{ column: UltraGridColumn, event: MouseEvent }>();
  @Output() filterClicked = new EventEmitter<{ column: UltraGridColumn, event: MouseEvent }>();

  getSortDirection(field: string): 'asc' | 'desc' | null {
    const model = this.sortModel.find(m => m.field === field);
    return model ? model.direction : null;
  }

  onSort(col: UltraGridColumn) {
    const current = this.getSortDirection(col.field);
    let next: 'asc' | 'desc' | null = 'asc';
    if (current === 'asc') next = 'desc';
    else if (current === 'desc') next = null;

    this.sortChanged.emit({ field: col.field, direction: next });
  }

  onColumnDrop(event: CdkDragDrop<string[]>) {
    const reordered = [...this.columns];
    moveItemInArray(reordered, event.previousIndex, event.currentIndex);
    this.columnsReordered.emit(reordered);
  }

  onResize(event: { field: string, width: number }) {
    this.columnResized.emit(event);
  }

  onHeaderCheckboxClick(event: MouseEvent) {
    event.stopPropagation();
    this.headerCheckboxClicked.emit(!this.isAllSelected);
  }

  onMenuClick(column: UltraGridColumn, event: MouseEvent) {
    event.stopPropagation();
    this.menuClicked.emit({ column, event });
  }

  onFilterClick(column: UltraGridColumn, event: MouseEvent) {
    event.stopPropagation();
    this.filterClicked.emit({ column, event });
  }
}
