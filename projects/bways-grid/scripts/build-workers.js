const esbuild = require('esbuild');
const fs = require('fs');
const path = require('path');

const WORKERS_DIR = path.join(__dirname, '../src/lib/workers');
const OUTPUT_DIR = path.join(__dirname, '../src/lib/workers/generated');

async function buildWorkers() {
    // Ensure output directory exists
    if (!fs.existsSync(OUTPUT_DIR)) {
        fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    }

    const workerFiles = ['sorting.worker.ts', 'export.worker.ts', 'excel.worker.ts'];

    for (const file of workerFiles) {
        const inputPath = path.join(WORKERS_DIR, file);
        const baseName = file.replace('.ts', '');
        const outputPath = path.join(OUTPUT_DIR, `${baseName}.code.ts`);

        console.log(`Bundling ${file}...`);

        try {
            // Bundle to a minified string of Javascript
            const result = await esbuild.build({
                entryPoints: [inputPath],
                bundle: true,
                minify: true,
                write: false,
                format: 'iife',
                target: 'es2020'
            });

            const codeString = result.outputFiles[0].text;

            // Escape backticks and dollar signs for template literal
            const escapedCode = codeString.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$/g, '\\$');

            const tsFileContent = `// AUTO-GENERATED FILE. DO NOT EDIT.
// Built from src/lib/workers/${file}
export const ${baseName.toUpperCase().replace('.', '_')}_CODE = \`${escapedCode}\`;
`;

            fs.writeFileSync(outputPath, tsFileContent);
            console.log(`Successfully generated ${outputPath}`);

        } catch (error) {
            console.error(`Failed to build ${file}:`, error);
            process.exit(1);
        }
    }
}

buildWorkers();
