import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BwaysGridModule, UltraGridColumn, UltraGridConfig, ValueColumnModel } from 'bways-grid';
import { Data } from './data';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [BwaysGridModule, FormsModule],
  templateUrl: './app.component.html'
})
export class AppComponent implements OnInit {
  private dataService = inject(Data);
  rowData: any[] = [];
  isLoading: boolean = true;
  
  fromDate: string = '2026-01-01';
  toDate: string = '2026-01-03';

  ngOnInit() {
    this.fetchAtaData();
  }

  fetchAtaData() {
    this.isLoading = true;
    // Format YYYY-MM-DD to YYYYMMDD
    const formattedFrom = this.fromDate.replace(/-/g, '');
    const formattedTo = this.toDate.replace(/-/g, '');

    this.dataService.getAtaData(formattedFrom, formattedTo).subscribe({
      next: (data) => {
        if (Array.isArray(data) && data.length > 0 && Array.isArray(data[0])) {
          this.rowData = data[0];
        } else {
          this.rowData = data;
        }
        if (!this.rowData || this.rowData.length === 0) {
            this.rowData = this.generateMockData();
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error fetching grid data, using mock data:', err);
        this.rowData = this.generateMockData();
        this.isLoading = false;
      }
    });
  }

  private generateMockData(): any[] {
    const states = ['Maharashtra', 'Tamil Nadu', 'Gujarat', 'Delhi', 'Karnataka', 'Haryana'];
    const docTypes = ['Credit Note', 'Debit Note', 'Direct Purchase', 'Indirect Purchase'];
    const mock = [];
    for (let i = 0; i < 1000; i++) {
        mock.push({
            COBRANCH_NAME: `Branch ${String.fromCharCode(65 + (i % 6))}`,
            COSTATE_NAME: states[i % states.length],
            DOC_TYPE: docTypes[i % docTypes.length],
            PARTY_NAME: `Party ${i + 1}`,
            AMOUNT: (Math.random() * 50000) - 10000,
            TRAN_DATE: '2026-02-15'
        });
    }
    return mock;
  }

  columns: UltraGridColumn[] = [
    { field: 'COBRANCH_NAME', headerName: 'Branch', width: 150, headerCheckboxSelection: true, checkboxSelection: true, enableRowGroup: true },
    { field: 'COSTATE_NAME', headerName: 'State', width: 150, enableRowGroup: true },
    { field: 'DOC_TYPE', headerName: 'Doc Type', width: 150, pivot: true, enableRowGroup: true },
    { field: 'PARTY_NAME', headerName: 'Party Name', width: 300 },
    { field: 'AMOUNT', headerName: 'Amount', width: 150, aggFunc: 'sum' },
    { field: 'TRAN_DATE', headerName: 'Transaction Date', width: 150, pivot: true }
  ];

  gridConfig: UltraGridConfig = {
    rowHeight: 42,
    headerHeight: 48,
    theme: 'ag-theme-alpine',
    multiSort: true,
    rowSelection: 'multiple',
    sideBar: true,
    groupIncludeFooter: true,
    statusBar: true,
    pivotMode: true,
    excelExportOptions: {
      customHeaders: [
        ['ATA FREIGHT LINE LTD.'],
        ['Report: ATA Transaction Summary'],
        ['Date: ' + new Date().toLocaleDateString()],
        [''] // Spacer row
      ]
    }
  };

  // Pre-configure some state for verification
  rowGroups: string[] = [];
  pivotCols: string[] = [];
  values: ValueColumnModel[] = [];
}
