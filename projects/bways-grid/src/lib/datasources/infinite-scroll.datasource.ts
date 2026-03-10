import { CollectionViewer, DataSource } from '@angular/cdk/collections';
import { BehaviorSubject, Observable, Subscription } from 'rxjs';
import { ServerDataSource } from './server-datasource.interface';

export class InfiniteScrollDataSource<T> extends DataSource<T | undefined> {
    private _cachedData: (T | undefined)[] = [];
    private _dataStream = new BehaviorSubject<(T | undefined)[]>([]);
    private _subscription = new Subscription();
    private _fetchedPages = new Set<number>();
    private _pageSize = 100;

    constructor(private _serverDataSource: ServerDataSource<T>, private _bufferSize: number = 200) {
        super();
        this._pageSize = this._bufferSize;
    }

    connect(collectionViewer: CollectionViewer): Observable<(T | undefined)[]> {
        this._subscription.add(
            collectionViewer.viewChange.subscribe(range => {
                const startPage = this._getPageForIndex(range.start);
                const endPage = this._getPageForIndex(range.end - 1);

                for (let i = startPage; i <= endPage; i++) {
                    this._fetchPage(i);
                }
            })
        );
        return this._dataStream;
    }

    disconnect(): void {
        this._subscription.unsubscribe();
    }

    private _getPageForIndex(index: number): number {
        return Math.floor(index / this._pageSize);
    }

    private _fetchPage(page: number) {
        if (this._fetchedPages.has(page)) {
            return;
        }

        this._fetchedPages.add(page);
        const startRow = page * this._pageSize;
        const endRow = startRow + this._pageSize;

        this._serverDataSource.getRows({ startRow, endRow }).subscribe(res => {
            // Initialize array to totalCount if not yet done
            if (this._cachedData.length !== res.totalCount) {
                this._cachedData = Array.from<T | undefined>({ length: res.totalCount }).fill(undefined);
            }

            this._cachedData.splice(startRow, res.rows.length, ...res.rows);
            this._dataStream.next([...this._cachedData]);
        });
    }
}
