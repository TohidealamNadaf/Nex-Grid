import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy, ViewEncapsulation, HostBinding } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UltraGridColumn } from '../../models/column.model';
import { UltraGridRow } from '../../models/row.model';
import { CellComponent } from '../cell/cell.component';

@Component({
  selector: 'ug-row',
  standalone: true,
  imports: [CommonModule, CellComponent],
  template: `
    <div class="ug-row-cells">
      <ug-cell 
        *ngFor="let col of columns; let isFirst = first; let isLast = last; trackBy: trackByField"
        [column]="col"
        [row]="row"
        [isSelected]="$any(row)?.selected"
        [isFirstColumn]="isFirst"
        [groupExpanded]="isExpanded"
        (groupToggleClicked)="onGroupToggle()"
        [style.width.px]="col.width || 200"
        [style.min-width.px]="col.minWidth"
        [style.max-width.px]="col.maxWidth"
        [class.ug-cell-hide]="col.hide"
        [class.ug-pinned-left]="col.pinned === 'left'"
        [class.ug-pinned-right]="col.pinned === 'right'"
        [style.left.px]="col._leftOffset"
        [style.right.px]="col._rightOffset"
        [style.flex-grow]="isLast ? 1 : 0">
      </ug-cell>
    </div>
  `,
  styles: [`
    ug-row {
      display: inline-flex;
      min-width: 100%;
      border-bottom: 1px solid var(--ug-border-color);
      background-color: var(--ug-row-bg);
      box-sizing: border-box;
      transition: background-color 0.2s;
    }
    ug-row:hover {
      background-color: var(--ug-row-hover-bg);
    }
    ug-row.ug-row-selected {
      background-color: var(--ug-row-selected-bg);
    }
    ug-row.ug-row-group-footer {
      background-color: var(--ug-group-footer-bg, #f8f9fa);
      font-weight: 600;
      border-top: 1px solid var(--ug-border-color);
      border-bottom: 2px solid var(--ug-border-color);
    }
    ug-row.ug-row-group-footer:hover {
      background-color: var(--ug-group-footer-bg, #f8f9fa);
    }
    .ug-row-cells {
      display: flex;
      width: 100%;
      height: 100%;
    }
    .ug-cell-hide {
      display: none !important;
    }
    ug-cell.ug-pinned-left {
      position: sticky;
      z-index: 1;
      border-right: 1px solid var(--ug-border-color);
      background-color: var(--ug-pinned-row-bg, var(--ug-row-bg));
      backdrop-filter: var(--ug-pinned-blur, none);
    }
    ug-cell.ug-pinned-right {
      position: sticky;
      z-index: 1;
      border-left: 1px solid var(--ug-border-color);
      background-color: var(--ug-pinned-row-bg, var(--ug-row-bg));
      backdrop-filter: var(--ug-pinned-blur, none);
    }
    ug-row:hover ug-cell.ug-pinned-left,
    ug-row:hover ug-cell.ug-pinned-right {
      background-color: var(--ug-pinned-row-hover-bg, var(--ug-row-hover-bg));
    }
    ug-row.ug-row-selected ug-cell.ug-pinned-left,
    ug-row.ug-row-selected ug-cell.ug-pinned-right {
      background-color: var(--ug-pinned-row-selected-bg, var(--ug-row-selected-bg));
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None
})
export class RowComponent {
  @Input() columns: UltraGridColumn[] = [];
  @Input() row!: UltraGridRow;
  @Input() rowHeight: number = 42;
  @Input() isExpanded: boolean = false;
  @Input() selectionVersion: number = 0;

  @Output() groupToggled = new EventEmitter<void>();

  @HostBinding('class.ug-row-selected') get isSelected() {
    return this.row?.selected;
  }

  @HostBinding('class.ug-row-group-footer') get isGroupFooter() {
    return this.row?.type === 'group-footer';
  }

  @HostBinding('style.height.px') get height() {
    return this.rowHeight;
  }

  trackByField(index: number, col: UltraGridColumn): string {
    return col.field;
  }

  onGroupToggle() {
    this.groupToggled.emit();
  }

}