import { Observable } from 'rxjs';

export interface ServerResponse<T = any> {
    rows: T[];
    totalCount: number;
}

export interface GetRowsParams {
    startRow: number;
    endRow: number;
    sortModel?: any;
    filterModel?: any;
}

export interface ServerDataSource<T = any> {
    getRows(params: GetRowsParams): Observable<ServerResponse<T>>;
}
