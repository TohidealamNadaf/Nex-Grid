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
  errorMessage: string = '';

  fromDate: string = '2026-01-01';
  toDate: string = '2026-01-03';
  activeRange: string = '';

  ngOnInit() {
    this.fetchAtaData();
  }

  fetchAtaData() {
    this.activeRange = ''; // Reset active range when manual search is triggered
    this.isLoading = true;
    this.errorMessage = '';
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
          this.rowData = [];
          this.errorMessage = 'No data found for the selected date range.';
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error fetching grid data:', err);
        this.rowData = [];
        this.errorMessage = 'Failed to connect to server. Please check if the API server is running.';
        this.isLoading = false;
      }
    });
  }

  setDateRange(range: '7D' | '1M' | '3M' | '6M') {
    this.activeRange = range;
    const to = new Date();
    const from = new Date();

    if (range === '7D') {
      from.setDate(to.getDate() - 7);
    } else if (range === '1M') {
      from.setMonth(to.getMonth() - 1);
    } else if (range === '3M') {
      from.setMonth(to.getMonth() - 3);
    }
    else if (range === '6M') {
      from.setMonth(to.getMonth() - 6);
    }

    this.toDate = this.formatDate(to);
    this.fromDate = this.formatDate(from);

    // Call data fetch directly since preset was clicked
    this.isLoading = true;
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
          this.rowData = [];
          this.errorMessage = 'No data found for the selected date range.';
        }
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error fetching grid data:', err);
        this.rowData = [];
        this.errorMessage = 'Failed to connect to server. Please check if the API server is running.';
        this.isLoading = false;
      }
    });
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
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
