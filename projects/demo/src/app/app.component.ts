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
    this.activeRange = '';
    this.isLoading = true;
    this.errorMessage = '';

    // Fallback demo data with 15 columns
    this.rowData = [
      'Account wise Purchase Invoice Cash/Bank/Employee',
      'Account wise Purchase Invoice Credit',
      'Account wise Purchase Invoice Import',
      'Labour Purchase Account wise',
      'Labour Purchase Invoice against Order',
      'Labour Purchase without Order',
      'Product wise Purchase Invoice Cash/Bank/Employee',
      'Product wise Purchase Invoice Credit',
      'Purchase Invoice against Domestic Order',
      'Purchase Invoice against Import Order'
    ].map((name, i) => {
      const row: any = { 
        Data: name, 
        Description: `Detailed description for ${name}`,
        Col3: `Val ${i}-3`,
        Col4: `Val ${i}-4`,
        Col5: `Val ${i}-5`,
        Col6: `Val ${i}-6`,
        Col7: `Val ${i}-7`,
        Col8: `Val ${i}-8`,
        Col9: `Val ${i}-9`,
        Col10: `Val ${i}-10`,
        Col11: `Val ${i}-11`,
        Col12: `Val ${i}-12`,
        Col13: `Val ${i}-13`,
        Col14: `Val ${i}-14`,
        Col15: `Val ${i}-15`
      };
      return row;
    });
    this.isLoading = false;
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
    this.fetchAtaData();
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }



  columns: UltraGridColumn[] = [
    { field: 'Data', headerName: 'Data', width: 300, headerCheckboxSelection: true, checkboxSelection: true },
    { field: 'Description', headerName: 'Description', width: 300 },
    { field: 'Col3', headerName: 'Column 3', width: 150 },
    { field: 'Col4', headerName: 'Column 4', width: 150 },
    { field: 'Col5', headerName: 'Column 5', width: 150 },
    { field: 'Col6', headerName: 'Column 6', width: 150 },
    { field: 'Col7', headerName: 'Column 7', width: 150 },
    { field: 'Col8', headerName: 'Column 8', width: 150 },
    { field: 'Col9', headerName: 'Column 9', width: 150 },
    { field: 'Col10', headerName: 'Column 10', width: 150 },
    { field: 'Col11', headerName: 'Column 11', width: 150 },
    { field: 'Col12', headerName: 'Column 12', width: 150 },
    { field: 'Col13', headerName: 'Column 13', width: 150 },
    { field: 'Col14', headerName: 'Column 14', width: 150 },
    { field: 'Col15', headerName: 'Column 15', width: 150 }
  ];

  gridConfig: UltraGridConfig = {
    rowHeight: 42,
    headerHeight: 48,
    theme: 'ag-theme-alpine',
    multiSort: true,
    rowSelection: 'multiple',
    sideBar: true,
    groupIncludeFooter: false,
    statusBar: true,
    pivotMode: false
  };

  // Pre-configure some state for verification
  rowGroups: string[] = [];
  pivotCols: string[] = [];
  values: ValueColumnModel[] = [];

  // Track selected data
  selectedData: any[] = [];

  onSelectionChanged(selectedRows: any[]) {
    this.selectedData = selectedRows;
  }

  proceedNext() {
    if (this.selectedData.length === 0) {
      alert('Please select at least one row before proceeding.');
      return;
    }

    console.log('--- FETCHING NEXT DATA FOR SELECTED ROWS ---');
    console.log(this.selectedData);
    alert(`Successfully captured ${this.selectedData.length} selected rows!\n\nOpen your browser console to see the exact data that would be sent to your backend API.`);
  }
}
