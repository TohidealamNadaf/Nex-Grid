import { Injectable } from '@angular/core';
import { UltraGridRow } from '../models/row.model';

@Injectable({
    providedIn: 'root'
})
export class RowCache {
    private _cache: WeakMap<any, UltraGridRow> = new WeakMap();

    getRow(data: any): UltraGridRow | undefined {
        return this._cache.get(data);
    }

    setRow(data: any, row: UltraGridRow): void {
        if (data) {
            this._cache.set(data, row);
        }
    }

    clear(): void {
        this._cache = new WeakMap();
    }
}
