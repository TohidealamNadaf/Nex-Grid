import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { timeout, catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class Data {
  private http = inject(HttpClient);

  getAtaData(fromDate: string, toDate: string): Observable<any[]> {
    const headers = new HttpHeaders({
      'x-company-id': '101',
      'x-company-unique': 'DEFAULT'
    });

    return this.http.get<any[]>(`https://bways.compservtech.com/testmacheasyapi/public/ATA/?chrFromDate=${fromDate}&chrToDate=${toDate}`, { headers })
      .pipe(
        timeout(60000), // Enforce a 60-second timeout to prevent SSR hangs
        catchError(err => throwError(() => err))
      );
  }
}
