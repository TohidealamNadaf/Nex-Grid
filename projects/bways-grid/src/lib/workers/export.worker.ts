/// <reference lib="webworker" />
import { CsvExportOptions } from '../models/csv-export.model';
import { UltraGridColumn } from '../models/column.model';

const CHUNK_SIZE = 10000;

addEventListener('message', ({ data: msg }) => {
    const { action, columns, data, options } = msg;

    if (action === 'START_EXPORT') {
        try {
            const separator = options.separator || ',';
            const includeHeaders = options.includeHeaders !== false;

            // We use an array of strings as a payload buffer. 
            // V8 String concat `a += b` can hit memory bounds and slow down exponentially.
            // Joining an array at the end is orders of magnitude faster and memory-safe.
            const parts: string[] = [];

            // Write Headers
            if (includeHeaders) {
                const headerRow = columns.map((col: UltraGridColumn) => escapeCsvValue(col.headerName || col.field, separator)).join(separator);
                parts.push(headerRow + '\n');
            }

            // We use a helper function to process rows recursively to handle hidden/collapsed tree children
            let currentChunkStr = '';
            let rowCount = 0;

            const processRow = (row: any, currentLevel: number) => {
                // If it's a flattened Tree Node (from Grid engine), extract the underlying 'data'
                const rowData = row.data ? row.data : row;

                const csvRow = columns.map((col: UltraGridColumn, colIndex: number) => {
                    let val = rowData[col.field];

                    // Add indentation for TREE data on the very first column
                    if (colIndex === 0 && currentLevel > 0) {
                        const indent = '   '.repeat(currentLevel);
                        val = indent + (val || '');
                    }

                    // Append count to groups if it's the group field
                    if (colIndex === 0 && row.type === 'group' && row.children) {
                        val = (val || '') + ` (${row.children.length})`;
                    }

                    return escapeCsvValue(val, separator);
                }).join(separator);

                currentChunkStr += csvRow + '\n';
                rowCount++;

                if (rowCount > 0 && rowCount % CHUNK_SIZE === 0) {
                    parts.push(currentChunkStr);
                    currentChunkStr = '';
                }

                // Recursively process children if they exist to ensure collapsed rows are exported
                if (row.type === 'group' && row.children && row.children.length > 0) {
                    for (const child of row.children) {
                        processRow(child, currentLevel + 1);
                    }
                }
            };

            for (let i = 0; i < data.length; i++) {
                // Determine base level, usually 0 for top level rows. 
                // data[i].level might already be set if it came from the flattener, so we prefer that if present.
                const baseLevel = data[i].level || 0;
                processRow(data[i], baseLevel);
            }

            // Push final remaining rows
            if (currentChunkStr) {
                parts.push(currentChunkStr);
            }

            // Return the Array of Strings (not joined) back to main thread.
            // The Main Thread using `new Blob(parts)` accepts string arrays directly and handles the concatenation 
            // using native fast path, avoiding hitting Javascript String length allocation limits.
            postMessage({
                action: 'COMPLETE',
                payload: {
                    parts,
                    type: 'text/csv;charset=utf-8'
                }
            });

        } catch (e: any) {
            postMessage({ action: 'ERROR', error: e.message || 'CSV Export Failed' });
        }
    }
});

function escapeCsvValue(value: any, separator: string): string {
    if (value === null || value === undefined) {
        return '';
    }

    const strValue = String(value);

    // If the value contains the separator, a newline, or a double quote, it must be enclosed in quotes
    if (strValue.includes(separator) || strValue.includes('\n') || strValue.includes('"')) {
        // Double up any existing quotes inside the string, then wrap the whole string in quotes
        return `"${strValue.replace(/"/g, '""')}"`;
    }

    return strValue;
}
