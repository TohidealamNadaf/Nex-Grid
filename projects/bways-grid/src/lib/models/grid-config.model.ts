export interface UltraGridConfig {
    rowHeight?: number;
    headerHeight?: number;
    bufferSize?: number;
    theme?: 'ag-theme-alpine' | 'ag-theme-balham' | 'custom';
    multiSort?: boolean;
    rowSelection?: 'single' | 'multiple';
    sideBar?: boolean;
    groupIncludeFooter?: boolean;
    statusBar?: boolean;
    pivotMode?: boolean;
    pivotColumns?: string[];
    excelExportOptions?: {
        customHeaders?: any[][];
    };
}
