import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UltraGridColumn } from '../../models/column.model';
import { UltraGridRow } from '../../models/row.model';

@Component({
  selector: 'ug-cell',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="ug-cell-wrapper" [style.padding-left.px]="isAutoGroupColumn && row.level ? row.level * 20 : 0">
      
      <!-- Group Expand/Collapse Caret -->
      <div 
        class="ug-group-caret" 
        *ngIf="isAutoGroupColumn && isGroup"
        (click)="onGroupToggleClick($event)">
        <svg *ngIf="groupExpanded" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
        <svg *ngIf="!groupExpanded" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
      </div>

      <div class="ug-cell-checkbox" *ngIf="column.checkboxSelection && row.type !== 'group-footer'" (click)="onCheckboxClick($event)">
        <input type="checkbox" [checked]="isSelected" />
      </div>
      <ng-container *ngIf="column.cellTemplate; else defaultCell">
        <ng-container *ngTemplateOutlet="column.cellTemplate; context: { $implicit: row.data, row: row, column: column }"></ng-container>
      </ng-container>
      <ng-template #defaultCell>
        <div class="ug-cell-content" [title]="formattedValue">
          <ng-container *ngIf="isAutoGroupColumn && isGroup">
            <b>{{ formattedValue }}</b>
            <span class="ug-group-count" *ngIf="row.type === 'group'">({{ $any(row).childCount || 0 }})</span>
          </ng-container>
          <ng-container *ngIf="isGroupFooter">
            <b *ngIf="isAutoGroupColumn">
              {{ $any(row).groupField === 'Grand Total' ? 'Grand Total' : 'Total' }}
            </b>
            <span *ngIf="!isAutoGroupColumn">{{ formattedValue }}</span>
          </ng-container>
          <ng-container *ngIf="!(isAutoGroupColumn && (isGroup || isGroupFooter)) && !isGroupFooter">
            {{ formattedValue }}
          </ng-container>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    ug-cell {
      display: flex;
      align-items: center;
      padding: 0 16px;
      overflow: hidden;
      text-overflow: ellipsis;
      flex-shrink: 0;
      flex-grow: 0;
      white-space: nowrap;
      box-sizing: border-box;
      height: 100%;
    }
    .ug-cell-wrapper {
      display: flex;
      align-items: center;
      width: 100%;
      height: 100%;
      overflow: hidden;
    }
    .ug-cell-checkbox {
      margin-right: 12px;
      display: flex;
      align-items: center;
    }
    .ug-cell-checkbox input[type="checkbox"] {
      width: 16px;
      height: 16px;
      cursor: pointer;
      accent-color: var(--ug-primary-color);
    }
    .ug-cell-content {
      overflow: hidden;
      text-overflow: ellipsis;
      width: 100%;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .ug-group-caret {
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 20px;
      height: 20px;
      margin-right: 4px;
      color: var(--ug-text-color);
      opacity: 0.7;
      transition: opacity 0.2s;
    }
    .ug-group-caret:hover {
      opacity: 1;
    }
    .ug-group-count {
      font-size: 0.85em;
      opacity: 0.6;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None
})
export class CellComponent {
  @Input() column!: UltraGridColumn;
  @Input() row!: UltraGridRow;
  @Input() isSelected?: boolean = false;
  @Input() isFirstColumn: boolean = false;
  @Input() groupExpanded: boolean = false;

  @Output() groupToggleClicked = new EventEmitter<void>();

  get isGroup(): boolean {
    return !!this.row && this.row.type === 'group';
  }

  get isGroupFooter(): boolean {
    return !!this.row && this.row.type === 'group-footer';
  }

  get isAutoGroupColumn(): boolean {
    return this.column.field === 'ag-Grid-AutoColumn';
  }

  get value(): any {
    if (this.isAutoGroupColumn && (this.isGroup || this.isGroupFooter)) {
      return (this.row as any).groupKey;
    }
    return this.row && this.row.data ? this.row.data[this.column.field] : null;
  }

  get formattedValue(): string {
    const v = this.value;
    if (v == null) return '';

    // For Group Header or Group Footer in the Auto Column, we show the key directly (State Name, etc.)
    if (this.isAutoGroupColumn && (this.isGroup || this.isGroupFooter)) {
      return v;
    }

    // Try parsing as number for formatting (thousands separators, limited decimals)
    const isNumPrimitive = typeof v === 'number' && isFinite(v);

    // If field or header name suggests it's a date/time, skip numeric formatting
    const lowerField = this.column.field.toLowerCase();
    const lowerHeader = this.column.headerName?.toLowerCase() || '';
    if (lowerField.includes('date') || lowerField.includes('time') || lowerField.includes('ata') ||
        lowerHeader.includes('date') || lowerHeader.includes('time') || lowerHeader.includes('ata')) {
        return v;
    }
    
    // Robust parsing for string-numbers
    let num = NaN;
    if (isNumPrimitive) {
        num = v;
    } else {
        // Only try to parse if it's not a boolean and looks potentially numeric
        if (typeof v === 'string' && (v.includes('.') || v.match(/[0-9]/))) {
             num = Number(v.replace(/[^0-9.-]/g, ''));
        }
    }

    if (!isNaN(num) && isFinite(num)) {
      // Use en-US for standard thousands separators
      return num.toLocaleString('en-US', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
      });
    }

    return v;
  }

  onCheckboxClick(event: MouseEvent) {
    // Handled up the pipe by the row selection
  }

  onGroupToggleClick(event: MouseEvent) {
    event.stopPropagation();
    this.groupToggleClicked.emit();
  }
}
