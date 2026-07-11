export type CsvRow = Record<string, string>;

export type ParsedCsv = {
  filename: string;
  headers: string[];
  previewRows: CsvRow[];
  totalRows: number;
  totalColumns: number;
};

export const CSV_CONFIG = {
  maxSizeBytes: 10 * 1024 * 1024,
  maxSizeLabel: '10 MB',
  acceptedExtensions: ['.csv'] as const,
  acceptedMimeTypes: ['text/csv', 'application/vnd.ms-excel'] as const,
  previewRowLimit: 20,
  pageSize: 5,
} as const;
