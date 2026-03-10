import { Component, Input, Output, EventEmitter, ViewEncapsulation, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { UltraGridColumn } from '../../models/column.model';

@Component({
  selector: 'ug-choose-columns',
  standalone: true,
  imports: [CommonModule, FormsModule, DragDropModule],
  template: `
    <div class="ug-choose-columns-panel">
      
      <div class="ug-cc-header">
        <span class="ug-cc-title">Choose Columns</span>
        <button class="ug-cc-close" (click)="onClose()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
      </div>

      <div class="ug-cc-search">
        <div class="ug-cc-search-icon">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
        </div>
        <input type="text" placeholder="Search..." [(ngModel)]="searchQuery" />
      </div>

      <div class="ug-cc-list" cdkDropList (cdkDropListDropped)="onDrop($event)">
        <ng-container *ngFor="let col of columns">
            <div class="ug-cc-item" cdkDrag *ngIf="matchesSearch(col)">
            
            <label class="ug-cc-label">
                <input type="checkbox" [checked]="!col.hide" (change)="toggleVisibility(col)" />
                <span class="ug-cc-drag-handle" cdkDragHandle>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 6h.01M16 6h.01M8 12h.01M16 12h.01M8 18h.01M16 18h.01"/></svg>
                </span>
                <span class="ug-cc-name">{{ col.headerName || col.field }}</span>
            </label>

            </div>
        </ng-container>
      </div>

    </div>
  `,
  styleUrls: ['./choose-columns.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None
})
export class ChooseColumnsComponent {
  @Input() columns: UltraGridColumn[] = [];
  @Output() columnsChanged = new EventEmitter<UltraGridColumn[]>();
  @Output() closePanel = new EventEmitter<void>();

  searchQuery = '';

  onClose() {
    this.closePanel.emit();
  }

  matchesSearch(col: UltraGridColumn): boolean {
    if (!this.searchQuery) return true;
    const name = (col.headerName || col.field || '').toLowerCase();
    return name.includes(this.searchQuery.toLowerCase());
  }

  toggleVisibility(col: UltraGridColumn) {
    col.hide = !col.hide;
    this.emitChange();
  }

  onDrop(event: CdkDragDrop<UltraGridColumn[]>) {
    // Because of the *ngIf matching search, the index in the drag drop event might not match the original array 
    // if the user is filtering. We will only allow reordering if search is empty to be safe, 
    // or we have to map visual index to actual index.
    if (this.searchQuery) {
      // Find actual indices
      const visibleCols = this.columns.filter(c => this.matchesSearch(c));
      const movedItem = visibleCols[event.previousIndex];
      const targetItem = visibleCols[event.currentIndex];

      const actualPrevIdx = this.columns.indexOf(movedItem);
      const actualCurrIdx = this.columns.indexOf(targetItem);

      moveItemInArray(this.columns, actualPrevIdx, actualCurrIdx);
    } else {
      moveItemInArray(this.columns, event.previousIndex, event.currentIndex);
    }

    this.emitChange();
  }

  private emitChange() {
    this.columnsChanged.emit([...this.columns]);
  }
}
