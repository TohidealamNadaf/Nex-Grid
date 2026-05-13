import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'ug-pagination',
  standalone: true,
  imports: [CommonModule, FormsModule], // Add FormsModule here
  template: `
    <div class="ug-pagination-container">
      <div class="ug-pagination-left">
        <!-- Optional space for additional footer info -->
      </div>
      <div class="ug-pagination-right" *ngIf="showControls">
        <div class="ug-page-size">
          <span>Page Size:</span>
          <select [ngModel]="isAllSelectedSize ? 'All' : pageSize" (ngModelChange)="onPageSizeChange($event)">
            <option [ngValue]="10">10</option>
            <option [ngValue]="25">25</option>
            <option [ngValue]="50">50</option>
            <option [ngValue]="100">100</option>
            <option [ngValue]="500">500</option>
            <option [ngValue]="'All'">All</option>
          </select>
        </div>
        <div class="ug-pagination-info">
          {{ startRow }} to {{ endRow }} of {{ totalCount || 'many' }}
        </div>
        <div class="ug-pagination-controls">
          <button [disabled]="isFirstPage" (click)="onPage(1)" title="First Page">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 17l-5-5 5-5M18 17l-5-5 5-5M6 17V7"></path></svg>
          </button>
          <button [disabled]="isFirstPage" (click)="onPrev()" title="Previous Page">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"></path></svg>
          </button>
          <span class="ug-page-info">Page {{ currentPage }} of {{ totalPages }}</span>
          <button [disabled]="isLastPage" (click)="onNext()" title="Next Page">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"></path></svg>
          </button>
          <button [disabled]="isLastPage" (click)="onPage(totalPages)" title="Last Page">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 17l5-5-5-5M6 17l5-5-5-5M18 17V7"></path></svg>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    ug-pagination {
      display: block;
      border-top: 1px solid var(--ug-border-color);
      background-color: var(--ug-footer-bg);
      color: var(--ug-footer-color);
      font-size: var(--ug-font-size);
    }
    .ug-pagination-container {
      display: flex;
      justify-content: space-between;
      align-items: center;
      height: 48px;
      padding: 0 16px;
    }
    .ug-pagination-right {
      display: flex;
      align-items: center;
      gap: 24px;
    }
    .ug-page-size {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .ug-page-size select {
      border: 1px solid var(--ug-border-color);
      border-radius: 4px;
      padding: 4px 8px;
      background-color: var(--ug-bg-color);
      color: var(--ug-footer-color);
      cursor: pointer;
      font-family: var(--ug-font-family);
    }
    .ug-pagination-info {
      font-weight: var(--ug-header-font-weight);
    }
    .ug-pagination-controls {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .ug-pagination-controls button {
      background: none;
      border: none;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: var(--ug-icon-color);
      padding: 4px;
      border-radius: 4px;
    }
    .ug-pagination-controls button:disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }
    .ug-pagination-controls button:not(:disabled):hover {
      background-color: var(--ug-row-hover-bg);
    }
    .ug-page-info {
      margin: 0 4px;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None
})
export class PaginationComponent {
  @Input() totalCount: number = 0;
  @Input() pageSize: number = 100;
  @Input() currentPage: number = 1;

  @Output() pageChanged = new EventEmitter<number>();
  @Output() pageSizeChanged = new EventEmitter<number>(); // Added new output

  get showControls() { return true; }
  get totalPages() { return Math.max(1, Math.ceil(this.totalCount / this.pageSize)); }
  get isFirstPage() { return this.currentPage <= 1; }
  // Provide for infinite scrolling where total count might not be known immediately
  get isLastPage() { return this.totalCount ? this.currentPage >= this.totalPages : false; }

  get startRow() { return this.totalCount === 0 && this.currentPage === 1 ? 0 : (this.currentPage - 1) * this.pageSize + 1; }
  get endRow() { return this.totalCount ? Math.min(this.currentPage * this.pageSize, this.totalCount) : this.currentPage * this.pageSize; }

  onPrev() {
    if (!this.isFirstPage) {
      this.pageChanged.emit(this.currentPage - 1);
    }
  }

  onNext() {
    if (!this.isLastPage) {
      this.pageChanged.emit(this.currentPage + 1);
    }
  }

  // Added new method
  onPage(page: number) {
    if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
      this.pageChanged.emit(page);
    }
  }

  get isAllSelectedSize() {
    return this.pageSize === this.totalCount && this.totalCount > 0;
  }

  // Added new method
  onPageSizeChange(size: any) {
    if (size === 'All') {
      this.pageSizeChanged.emit(this.totalCount);
    } else {
      this.pageSizeChanged.emit(Number(size));
    }
  }
}
