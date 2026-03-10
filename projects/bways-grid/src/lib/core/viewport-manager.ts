import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class ViewportManager {
    private _scrollTop = 0;
    private _viewportHeight = 600;
    private _rowHeight = 40;
    private _bufferSize = 20;

    get scrollTop(): number { return this._scrollTop; }
    set scrollTop(val: number) { this._scrollTop = val; }

    get viewportHeight(): number { return this._viewportHeight; }
    set viewportHeight(val: number) { this._viewportHeight = val; }

    get rowHeight(): number { return this._rowHeight; }
    set rowHeight(val: number) { this._rowHeight = val; }

    get bufferSize(): number { return this._bufferSize; }
    set bufferSize(val: number) { this._bufferSize = val; }

    getVisibleRange(): { start: number, end: number } {
        const startRowIndex = Math.floor(this._scrollTop / this._rowHeight);
        const endRowIndex = startRowIndex + Math.ceil(this._viewportHeight / this._rowHeight);

        const start = Math.max(0, startRowIndex - this._bufferSize);
        const end = endRowIndex + this._bufferSize;

        return { start, end };
    }
}
