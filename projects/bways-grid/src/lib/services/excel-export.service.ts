import { Injectable } from '@angular/core';
import { UltraGridColumn } from '../models/column.model';
import { ExcelExportOptions } from '../workers/excel.worker';
import { EXCEL_WORKER_CODE } from '../workers/generated/excel.worker.code';

@Injectable({
    providedIn: 'root'
})
export class ExcelExportService {
    
    exportDataAsExcel(options: ExcelExportOptions, columns: UltraGridColumn[], data: any[]): Promise<void> {
        return new Promise((resolve, reject) => {
            if (typeof Worker === 'undefined') {
                console.warn('Excel Export is only supported in browser environments with web workers');
                return reject(new Error('Web Workers not supported'));
            }

            // Create worker from blob
            const blob = new Blob([EXCEL_WORKER_CODE], { type: 'application/javascript' });
            const workerUrl = URL.createObjectURL(blob);
            const worker = new Worker(workerUrl);

            worker.onmessage = ({ data: response }) => {
                if (response.action === 'COMPLETE') {
                    const { buffer, type } = response.payload;
                    // Provide the exact MIME type to trigger correct local OS association
                    const exportBlob = new Blob([buffer], { type });
                    this.downloadBlob(exportBlob, options.fileName || 'export.xlsx');
                    
                    worker.terminate();
                    URL.revokeObjectURL(workerUrl);
                    resolve();
                } else if (response.action === 'ERROR') {
                    worker.terminate();
                    URL.revokeObjectURL(workerUrl);
                    reject(new Error(response.error));
                }
            };

            worker.onerror = (error) => {
                worker.terminate();
                URL.revokeObjectURL(workerUrl);
                reject(error);
            };

            // Start processing
            worker.postMessage({
                action: 'START_EXPORT',
                columns,
                data,
                options
            });
        });
    }

    private downloadBlob(blob: Blob, filename: string) {
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        link.style.display = 'none';
        
        document.body.appendChild(link);
        link.click();
        
        setTimeout(() => {
            document.body.removeChild(link);
            URL.revokeObjectURL(link.href);
        }, 100);
    }
}
