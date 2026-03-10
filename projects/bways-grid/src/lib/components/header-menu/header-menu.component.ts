import { Component, Input, Output, EventEmitter, HostListener, ViewEncapsulation, ElementRef, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UltraGridColumn } from '../../models/column.model';

@Component({
  selector: 'ug-header-menu',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="ug-header-menu-backdrop" *ngIf="isOpen" (click)="onClose()"></div>
    <div class="ug-header-menu-panel" *ngIf="isOpen" [style.top.px]="position.y" [style.left.px]="position.x">
      
      <!-- Sorting -->
      <div class="ug-menu-item" (click)="onSort('asc')">
        <svg class="ug-menu-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 19V5M5 12l7-7 7 7"/></svg>
        <span>Sort Ascending</span>
      </div>
      <div class="ug-menu-item" (click)="onSort('desc')">
        <svg class="ug-menu-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12l7 7 7-7"/></svg>
        <span>Sort Descending</span>
      </div>

      <div class="ug-menu-separator"></div>

      <!-- Pinning (Submenu trigger) -->
      <div class="ug-menu-item ug-has-submenu" (mouseenter)="showPinSubmenu = true" (mouseleave)="showPinSubmenu = false">
        <svg class="ug-menu-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 10l-4 4-4-4"/></svg>
        <span>Pin Column</span>
        <svg class="ug-menu-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>

        <div class="ug-submenu" *ngIf="showPinSubmenu">
          <div class="ug-menu-item" (click)="onPin(null)">
            <svg class="ug-menu-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" [style.visibility]="column?.pinned ? 'hidden' : 'visible'"><path d="M20 6L9 17l-5-5"/></svg>
            <span>No Pin</span>
          </div>
          <div class="ug-menu-item" (click)="onPin('left')">
             <svg class="ug-menu-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" [style.visibility]="column?.pinned === 'left' ? 'visible' : 'hidden'"><path d="M20 6L9 17l-5-5"/></svg>
            <span>Pin Left</span>
          </div>
          <div class="ug-menu-item" (click)="onPin('right')">
             <svg class="ug-menu-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" [style.visibility]="column?.pinned === 'right' ? 'visible' : 'hidden'"><path d="M20 6L9 17l-5-5"/></svg>
            <span>Pin Right</span>
          </div>
        </div>
      </div>

      <div class="ug-menu-separator"></div>

      <!-- Autosize -->
      <div class="ug-menu-item" (click)="onAutosize(false)">
        <span class="ug-menu-text-only">Autosize This Column</span>
      </div>
      <div class="ug-menu-item" (click)="onAutosize(true)">
        <span class="ug-menu-text-only">Autosize All Columns</span>
      </div>

      <div class="ug-menu-separator"></div>

      <!-- Grouping -->
      <div class="ug-menu-item" (click)="onGroup()">
        <svg class="ug-menu-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 3H3v18h18V3zM3 9h18M9 21V9"/></svg>
        <span>{{ isGrouped ? 'Un-Group by' : 'Group by' }} {{ column?.headerName || column?.field }}</span>
      </div>

      <div class="ug-menu-separator"></div>

      <!-- Choose Columns -->
      <div class="ug-menu-item" (click)="onChooseColumns()">
        <svg class="ug-menu-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><path d="M9 3v18"/></svg>
        <span>Choose Columns</span>
      </div>

    </div>
  `,
  styleUrls: ['./header-menu.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class HeaderMenuComponent {
  @Input() column?: UltraGridColumn;
  @Input() isOpen = false;
  @Input() position = { x: 0, y: 0 };
  @Input() groupModel: string[] = [];

  @Output() closeMenu = new EventEmitter<void>();
  @Output() sort = new EventEmitter<{ field: string, direction: 'asc' | 'desc' }>();
  @Output() pin = new EventEmitter<{ field: string, pinned: 'left' | 'right' | null }>();
  @Output() autosize = new EventEmitter<{ field: string, all: boolean }>();
  @Output() group = new EventEmitter<{ field: string }>();
  @Output() chooseColumns = new EventEmitter<void>();

  showPinSubmenu = false;

  get isGrouped(): boolean {
    return !!this.column && this.groupModel.includes(this.column.field);
  }

  constructor(private el: ElementRef) { }

  onClose() {
    this.closeMenu.emit();
  }

  onSort(direction: 'asc' | 'desc') {
    if (this.column) {
      this.sort.emit({ field: this.column.field, direction });
    }
    this.onClose();
  }

  onPin(pinned: 'left' | 'right' | null) {
    if (this.column) {
      this.pin.emit({ field: this.column.field, pinned });
    }
    this.onClose();
  }

  onAutosize(all: boolean) {
    if (this.column) {
      this.autosize.emit({ field: this.column.field, all });
    }
    this.onClose();
  }

  onGroup() {
    if (this.column) {
      this.group.emit({ field: this.column.field });
    }
    this.onClose();
  }

  onChooseColumns() {
    this.chooseColumns.emit();
    this.onClose();
  }
}
