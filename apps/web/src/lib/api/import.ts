import { env } from '@/config/env';
import type { ImportResult } from '@/types/import';

type ApiErrorResponse = {
  error?: string;
};

export async function importCsv(file: File): Promise<ImportResult> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${env.apiUrl}/api/import`, {
    method: 'POST',
    body: formData,
  });

  const data = (await response.json()) as ImportResult | ApiErrorResponse;

  if (!response.ok) {
    const message = 'error' in data && data.error ? data.error : 'Import failed';
    throw new Error(message);
  }

  return data as ImportResult;
}

export function formatProcessingTime(ms: number): string {
  if (ms < 1000) {
    return `${ms} ms`;
  }

  return `${(ms / 1000).toFixed(1)} s`;
}
