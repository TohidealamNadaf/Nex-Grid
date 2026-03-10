import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges, ViewEncapsulation, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { UltraGridColumn } from '../../models/column.model';

@Component({
  selector: 'ug-header-filter',
  standalone: true,
  imports: [CommonModule, FormsModule, ScrollingModule],
  template: `
    <div class="ug-header-filter-backdrop" *ngIf="isOpen" (click)="onClose()"></div>
    <div class="ug-header-filter-panel" *ngIf="isOpen" [style.top.px]="position.y" [style.left.px]="position.x">
      
      <div class="ug-filter-search">
        <div class="ug-filter-search-icon">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
        </div>
        <input type="text" placeholder="Search..." [(ngModel)]="searchQuery" (ngModelChange)="onSearchChanged()" />
      </div>

      <div class="ug-filter-list">
        <!-- Select All Checkbox -->
        <label class="ug-filter-item ug-filter-select-all">
            <input type="checkbox" [checked]="isAllSelected" (change)="toggleAll()" />
            <span>(Select All)</span>
        </label>

        <!-- Values Checkboxes -->
        <cdk-virtual-scroll-viewport itemSize="24" class="ug-filter-viewport">
            <label class="ug-filter-item" *cdkVirtualFor="let item of displayValues">
                <input type="checkbox" [checked]="selectedValues.has(item)" (change)="toggleValue(item)" />
                <span>{{ item === null || item === undefined || item === '' ? '(Blanks)' : item }}</span>
            </label>
        </cdk-virtual-scroll-viewport>

        <div class="ug-filter-empty" *ngIf="displayValues.length === 0">
           No matches found
        </div>
      </div>

    </div>
  `,
  styleUrls: ['./header-filter.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None
})
export class HeaderFilterComponent implements OnChanges {
  @Input() column?: UltraGridColumn;
  @Input() isOpen = false;
  @Input() position = { x: 0, y: 0 };

  // All unique values extracted from the dataset
  @Input() uniqueValues: any[] = [];

  // The currently applied active filter Set for this column
  @Input() activeFilterSet: Set<any> = new Set();

  @Output() closeFilter = new EventEmitter<void>();
  @Output() filterApplied = new EventEmitter<{ field: string, selected: Set<any> }>();

  searchQuery = '';
  displayValues: any[] = [];

  // Local working copy of selected values while the menu is open
  selectedValues: Set<any> = new Set();

  ngOnChanges(changes: SimpleChanges) {
    if (changes['isOpen'] && this.isOpen) {
      // Reset query and clone the active filters
      this.searchQuery = '';
      this.selectedValues = new Set(this.activeFilterSet);

      // If the active filter was totally empty (meaning NO filter was ever applied), 
      // Excel defaults to having EVERYTHING checked initially.
      if (this.activeFilterSet.size === 0) {
        this.uniqueValues.forEach(v => this.selectedValues.add(v));
      }

      this.applySearch();
    }

    if (changes['uniqueValues']) {
      this.applySearch();
    }
  }

  onClose() {
    this.closeFilter.emit();
  }

  onSearchChanged() {
    this.applySearch();
  }

  private applySearch() {
    if (!this.searchQuery) {
      this.displayValues = [...this.uniqueValues];
    } else {
      const lowerQ = this.searchQuery.toLowerCase();
      this.displayValues = this.uniqueValues.filter(val =>
        String(val).toLowerCase().includes(lowerQ)
      );
    }
  }

  get isAllSelected(): boolean {
    if (this.displayValues.length === 0) return false;
    return this.displayValues.every(val => this.selectedValues.has(val));
  }

  toggleAll() {
    const targetState = !this.isAllSelected;
    if (targetState) {
      this.displayValues.forEach(val => this.selectedValues.add(val));
    } else {
      this.displayValues.forEach(val => this.selectedValues.delete(val));
    }
    this.emitFilter();
  }

  toggleValue(val: any) {
    if (this.selectedValues.has(val)) {
      this.selectedValues.delete(val);
    } else {
      this.selectedValues.add(val);
    }
    this.emitFilter();
  }

  private emitFilter() {
    if (!this.column) return;

    // If "Select All" of all unique values is checked, we conceptually have NO filter.
    // E.g., if we select everything, we just clear the filter for performance.
    let finalSet = new Set(this.selectedValues);
    let isDefaultAllSelected = true;
    for (const val of this.uniqueValues) {
      if (!this.selectedValues.has(val)) {
        isDefaultAllSelected = false;
        break;
      }
    }

    if (isDefaultAllSelected) {
      finalSet = new Set(); // Empty means no filter
    }

    this.filterApplied.emit({ field: this.column.field, selected: finalSet });
  }
}
