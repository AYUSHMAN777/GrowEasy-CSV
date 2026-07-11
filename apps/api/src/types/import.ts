import type { CrmLead } from '@/types/crm';

export type CsvRecord = Record<string, string>;

export type ImportBatch = CsvRecord[];

export type ImportResult = {
  filename: string;
  totalRows: number;
  totalColumns: number;
  columns: string[];
  batchSize: number;
  batchCount: number;
  batches: ImportBatch[];
};

export type ImportPipelineResult = {
  filename: string;
  totalRecords: number;
  imported: number;
  skipped: number;
  failedRecords: number;
  processingTimeMs: number;
  leads: CrmLead[];
};

export const IMPORT_CONFIG = {
  batchSize: 20,
  maxFileSizeBytes: 10 * 1024 * 1024,
  allowedMimeTypes: ['text/csv', 'application/vnd.ms-excel', 'text/plain'] as const,
  allowedExtensions: ['.csv'] as const,
} as const;
