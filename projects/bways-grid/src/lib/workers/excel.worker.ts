import * as XLSX from 'xlsx';

export interface ExcelExportOptions {
    fileName?: string;
    includeHeaders?: boolean;
    customHeaders?: any[][]; // New property for rows to prepend
}

addEventListener('message', ({ data }) => {
    const { action, columns, data: rowData, options } = data;

    if (action === 'START_EXPORT') {
        console.log('Worker START_EXPORT with options:', options);
        try {
            const includeHeaders = options.includeHeaders !== false;
            const rows: any[][] = [];

            // 0. Prepend Custom Headers
            const custom = options.customHeaders;
            if (custom && Array.isArray(custom)) {
                for (let i = 0; i < custom.length; i++) {
                    rows.push(custom[i]);
                }
            }

            // 1. Process headers
            if (includeHeaders) {
                const headerRow = columns.map((col: any) => col.headerName || col.field);
                rows.push(headerRow);
            }

            // 2. Flatten Tree Data into 2D Array
            const flattenNode = (node: any, level: number) => {
                if (node.type === 'group') {
                    const row: any[] = [];
                    const padding = '  '.repeat(level);
                    const groupTitle = `${padding}${node.groupField}: ${node.groupKey}`;
                    
                    columns.forEach((col: any, idx: number) => {
                        if (idx === 0) {
                            row.push(groupTitle);
                        } else {
                            let val = '';
                            if (node.data && node.data[col.field] !== undefined && node.data[col.field] !== null) {
                                val = node.data[col.field];
                            }
                            row.push(val);
                        }
                    });
                    rows.push(row);

                    if (node.children && node.children.length > 0) {
                        for (const child of node.children) {
                            flattenNode(child, level + 1);
                        }
                    }
                } else if (node.type === 'group-footer') {
                    const row: any[] = [];
                    const padding = '  '.repeat(level);
                    columns.forEach((col: any, idx: number) => {
                        if (idx === 0) {
                            row.push(`${padding}Total (${node.groupKey})`);
                        } else {
                            row.push(node.data && node.data[col.field] != null ? node.data[col.field] : '');
                        }
                    });
                    rows.push(row);
                } else {
                    const row: any[] = columns.map((col: any) => {
                        if (node.data == null) return '';
                        const val = node.data[col.field];
                        return val != null ? val : '';
                    });
                    rows.push(row);
                }
            };

            for (let i = 0; i < rowData.length; i++) {
                const nodeVal = rowData[i];
                flattenNode(nodeVal, nodeVal.level || 0);
            }

            // 3. Generate XLSX
            const worksheet = XLSX.utils.aoa_to_sheet(rows);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
            
            // 4. Write to ArrayBuffer
            const u8 = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
            
            postMessage({ 
                action: 'COMPLETE', 
                payload: { 
                    buffer: u8, 
                    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
                } 
            });

        } catch (error: any) {
            postMessage({ action: 'ERROR', error: error.message || 'Excel Export Failed' });
        }
    }
});
