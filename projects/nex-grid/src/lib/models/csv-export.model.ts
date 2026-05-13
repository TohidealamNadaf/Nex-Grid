export interface CsvExportOptions {
    /** Whether to export all rows in the dataset or only the rows currently visible (filtered/sorted). Default: 'all' */
    mode?: 'visible' | 'all';

    /** The filename to save the downloaded file as. Default: 'export.csv' */
    fileName?: string;

    /** Whether to include the column headers in the first row. Default: true */
    includeHeaders?: boolean;

    /** The character used to separate values. Default: ',' */
    separator?: string;

    /** Optional list of column fields to export. If not provided, all visible columns are exported. */
    columnKeys?: string[];
}
