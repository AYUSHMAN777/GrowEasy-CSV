import Papa from 'papaparse';

import { CSV_CONFIG, type CsvRow, type ParsedCsv } from '@/types/csv';

export function parseCsvFile(file: File): Promise<ParsedCsv> {
  return new Promise((resolve, reject) => {
    Papa.parse<CsvRow>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          reject(new Error(results.errors[0]?.message ?? 'Failed to parse CSV file'));
          return;
        }

        const headers = results.meta.fields ?? [];
        const rows = results.data;
        const previewRows = rows.slice(0, CSV_CONFIG.previewRowLimit);

        resolve({
          filename: file.name,
          headers,
          previewRows,
          totalRows: rows.length,
          totalColumns: headers.length,
        });
      },
      error: (error) => {
        reject(new Error(error.message));
      },
    });
  });
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
