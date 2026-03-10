import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UltraGridColumn } from '../../models/column.model';
import { UltraGridRow } from '../../models/row.model';

@Component({
  selector: 'ug-cell',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="ug-cell-wrapper" [style.padding-left.px]="isFirstColumn && row.level ? row.level * 20 : 0">
      
      <!-- Group Expand/Collapse Caret -->
      <div 
        class="ug-group-caret" 
        *ngIf="isFirstColumn && isGroup"
        (click)="onGroupToggleClick($event)">
        <svg *ngIf="groupExpanded" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"></polyline></svg>
        <svg *ngIf="!groupExpanded" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
      </div>

      <div class="ug-cell-checkbox" *ngIf="column.checkboxSelection && row.type !== 'group-footer'" (click)="onCheckboxClick($event)">
        <input type="checkbox" [checked]="isSelected" />
      </div>
      <ng-container *ngIf="column.cellTemplate; else defaultCell">
        <ng-container *ngTemplateOutlet="column.cellTemplate; context: { $implicit: row?.data, row: row, column: column }"></ng-container>
      </ng-container>
      <ng-template #defaultCell>
        <div class="ug-cell-content" [title]="value">
          <ng-container *ngIf="isFirstColumn && isGroup">
            <b>{{ value }}</b>
            <span class="ug-group-count" *ngIf="row?.type === 'group'">({{ $any(row).childCount || 0 }})</span>
          </ng-container>
          <ng-container *ngIf="isGroupFooter">
            <b *ngIf="isFirstColumn">
              {{ $any(row).groupField === 'Grand Total' ? 'Grand Total' : 'Total' }}
            </b>
            <span *ngIf="!isFirstColumn">{{ formattedFooterValue }}</span>
          </ng-container>
          <ng-container *ngIf="!(isFirstColumn && isGroup) && !isGroupFooter">
            {{ value }}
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
      flex-grow: 1;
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

  get value(): any {
    return this.row && this.row.data ? this.row.data[this.column.field] : null;
  }

  get formattedFooterValue(): string {
    const v = this.value;
    if (v == null) return '';
    if (typeof v === 'number' && isFinite(v)) {
      return v.toLocaleString();
    }
    // Try parsing string numbers
    const num = Number(v);
    if (!isNaN(num) && isFinite(num)) {
      return num.toLocaleString();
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
