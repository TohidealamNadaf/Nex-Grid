import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CsvExportOptions } from '../models/csv-export.model';
import { UltraGridColumn } from '../models/column.model';
import { EXPORT_WORKER_CODE } from '../workers/generated/export.worker.code';

@Injectable({
    providedIn: 'root'
})
export class CsvExportService {
    private isBrowser: boolean;

    constructor(@Inject(PLATFORM_ID) platformId: Object) {
        this.isBrowser = isPlatformBrowser(platformId);
    }

    exportDataAsCsv(options: CsvExportOptions, columns: UltraGridColumn[], data: any[], config?: any): Promise<void> {
        return new Promise((resolve, reject) => {
            if (!this.isBrowser) {
                console.warn('CSV Export is only supported in browser environments');
                return resolve();
            }

            // Initialize Worker from inline JavaScript string blob
            const blob = new Blob([EXPORT_WORKER_CODE], { type: 'application/javascript' });
            const workerUrl = URL.createObjectURL(blob);
            const worker = new Worker(workerUrl);

            worker.onmessage = ({ data: workerData }) => {
                const { action, payload, error } = workerData;

                if (action === 'COMPLETE') {
                    this.downloadBlob(payload, options.fileName || 'export.csv');
                    worker.terminate();
                    URL.revokeObjectURL(workerUrl);
                    resolve();
                } else if (action === 'ERROR') {
                    worker.terminate();
                    URL.revokeObjectURL(workerUrl);
                    reject(new Error(error));
                }
            };

            worker.onerror = (err) => {
                worker.terminate();
                URL.revokeObjectURL(workerUrl);
                reject(err);
            };

            // Post the data to process
            worker.postMessage({
                action: 'START_EXPORT',
                columns,
                data,
                options
            });
        });
    }

    private downloadBlob(blobParams: { parts: string[], type: string }, fileName: string) {
        if (!fileName.toLowerCase().endsWith('.csv')) {
            fileName += '.csv';
        }

        // Add UTF-8 BOM so Excel opens CSV files with correct characters natively
        const BOM = '\uFEFF';
        const blob = new Blob([BOM, ...blobParams.parts], { type: blobParams.type });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;

        document.body.appendChild(a);
        a.click();

        // Clean up
        setTimeout(() => {
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }, 100);
    }
}
