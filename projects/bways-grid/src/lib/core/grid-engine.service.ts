import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';

export type GridEventName = 'rowClicked' | 'columnResized' | 'sortChanged' | 'filterChanged' | 'selectionChanged';

export interface GridEvent {
    name: GridEventName;
    payload: any;
}

@Injectable({
    providedIn: 'root'
})
export class GridEngineService {
    private _eventBus = new Subject<GridEvent>();

    get events$(): Observable<GridEvent> {
        return this._eventBus.asObservable();
    }

    dispatch(name: GridEventName, payload: any) {
        this._eventBus.next({ name, payload });
    }
}
