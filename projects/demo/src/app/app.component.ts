import { Component } from '@angular/core';
import { BwaysGridModule, UltraGridColumn, UltraGridConfig } from 'bways-grid';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [BwaysGridModule],
  templateUrl: './app.component.html'
})
export class AppComponent {
  columns: UltraGridColumn[] = [
    { field: 'country', headerName: 'Country', width: 250, headerCheckboxSelection: true, checkboxSelection: true },
    { field: 'sport', headerName: 'Sport', width: 200 },
    { field: 'name', headerName: 'Name', width: 200 },
    { field: 'totalWinnings', headerName: 'Total winnings', width: 150 },
    { field: '2023Winnings', headerName: '2023 winnings', width: 150 },
    { field: '2022Winnings', headerName: '2022 winnings', width: 150 }
  ];

  rowData = Array.from({ length: 1_000_000 }).map((_, i) => ({
    country: i % 5 === 0 ? 'France' : (i % 5 === 1 ? 'Peru' : (i % 5 === 2 ? 'Luxembourg' : (i % 5 === 3 ? 'Sweden' : 'Ireland'))),
    sport: i % 3 === 0 ? 'Softball' : (i % 3 === 1 ? 'Snowboarding' : 'Darts'),
    name: `User ${i + 1}`,
    totalWinnings: `$${(Math.random() * 100000).toFixed(0)}`,
    '2023Winnings': `$${(Math.random() * 50000).toFixed(0)}`,
    '2022Winnings': `$${(Math.random() * 50000).toFixed(0)}`,
  }));

  gridConfig: UltraGridConfig = {
    rowHeight: 42,
    headerHeight: 48,
    theme: 'ag-theme-alpine',
    multiSort: true,
    rowSelection: 'multiple',
    sideBar: true,
    groupIncludeFooter: true,
    statusBar: true
  };
}
