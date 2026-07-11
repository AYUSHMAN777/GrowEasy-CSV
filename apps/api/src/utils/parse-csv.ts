import Papa from 'papaparse';

import type { CsvRecord } from '@/types/import';
import { AppError } from '@/utils/app-error';

type ParseCsvResult = {
  records: CsvRecord[];
  columns: string[];
};

export function parseCsvBuffer(buffer: Buffer): ParseCsvResult {
  const content = buffer.toString('utf-8');

  if (!content.trim()) {
    throw new AppError('CSV file is empty', 400);
  }

  const result = Papa.parse<CsvRecord>(content, {
    header: true,
    skipEmptyLines: true,
  });

  if (result.errors.length > 0) {
    const message = result.errors[0]?.message ?? 'Failed to parse CSV file';
    throw new AppError(message, 400);
  }

  const columns = result.meta.fields ?? [];

  if (columns.length === 0) {
    throw new AppError('CSV file must contain a header row with at least one column', 400);
  }

  return {
    records: result.data,
    columns,
  };
}
