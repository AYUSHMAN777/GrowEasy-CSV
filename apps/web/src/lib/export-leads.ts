import Papa from 'papaparse';

import type { CrmLead } from '@/types/import';

function triggerDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function buildExportBasename(filename: string): string {
  const base = filename.replace(/\.csv$/i, '') || 'crm-import';
  return base.replace(/[^\w.-]+/g, '_');
}

export function exportLeadsAsJson(leads: CrmLead[], filename: string): void {
  const basename = buildExportBasename(filename);
  triggerDownload(JSON.stringify(leads, null, 2), `${basename}-crm-leads.json`, 'application/json');
}

export function exportLeadsAsCsv(leads: CrmLead[], filename: string): void {
  const basename = buildExportBasename(filename);
  const csv = Papa.unparse(leads);
  triggerDownload(csv, `${basename}-crm-leads.csv`, 'text/csv;charset=utf-8');
}
