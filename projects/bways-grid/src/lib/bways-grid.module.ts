import { NgModule } from '@angular/core';
import { UltraGridComponent } from './components/ultra-grid/ultra-grid.component';
import { HeaderComponent } from './components/header/header.component';
import { RowComponent } from './components/row/row.component';
import { CellComponent } from './components/cell/cell.component';
import { PaginationComponent } from './components/pagination/pagination.component';
import { ColumnResizeDirective } from './directives/column-resize.directive';
import { SideBarComponent } from './components/side-bar/side-bar.component';

const COMPONENTS = [
    UltraGridComponent,
    HeaderComponent,
    RowComponent,
    CellComponent,
    PaginationComponent,
    ColumnResizeDirective
];

@NgModule({
    imports: [
        UltraGridComponent,
        HeaderComponent,
        RowComponent,
        CellComponent,
        PaginationComponent,
        ColumnResizeDirective,
        SideBarComponent
    ],
    exports: [
        UltraGridComponent,
        HeaderComponent,
        RowComponent,
        CellComponent,
        PaginationComponent,
        ColumnResizeDirective,
        SideBarComponent
    ]
})
export class BwaysGridModule { }
