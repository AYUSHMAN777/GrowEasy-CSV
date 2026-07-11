'use client';

import { Sparkles } from 'lucide-react';
import * as React from 'react';

import { CsvPreviewTable } from '@/components/csv-preview-table';
import { CsvUploadZone } from '@/components/csv-upload-zone';
import { ImportLoadingOverlay } from '@/components/import-loading-overlay';
import { ImportResults } from '@/components/import-results';
import { ThemeToggle } from '@/components/theme-toggle';
import { Badge } from '@/components/ui/badge';
import { importCsv } from '@/lib/api/import';
import { parseCsvFile } from '@/lib/parse-csv';
import type { ParsedCsv } from '@/types/csv';
import type { ImportResult } from '@/types/import';

export function ImporterDashboard() {
  const [file, setFile] = React.useState<File | null>(null);
  const [parsedCsv, setParsedCsv] = React.useState<ParsedCsv | null>(null);
  const [importResult, setImportResult] = React.useState<ImportResult | null>(null);
  const [isParsing, setIsParsing] = React.useState(false);
  const [isImporting, setIsImporting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const handleFileSelect = React.useCallback(async (selectedFile: File) => {
    setFile(selectedFile);
    setParsedCsv(null);
    setImportResult(null);
    setError(null);
    setIsParsing(true);

    try {
      const result = await parseCsvFile(selectedFile);
      setParsedCsv(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse CSV file');
      setFile(null);
    } finally {
      setIsParsing(false);
    }
  }, []);

  const handleClear = React.useCallback(() => {
    setFile(null);
    setParsedCsv(null);
    setImportResult(null);
    setError(null);
  }, []);

  const handleConfirmImport = React.useCallback(async () => {
    if (!file) return;

    setIsImporting(true);
    setError(null);
    setImportResult(null);

    try {
      const result = await importCsv(file);
      setImportResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import failed');
    } finally {
      setIsImporting(false);
    }
  }, [file]);

  return (
    <div className="relative min-h-screen">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-1/4 top-0 h-[500px] w-[500px] rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute -right-1/4 bottom-0 h-[500px] w-[500px] rounded-full bg-primary/5 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-10 flex items-start justify-between gap-4">
          <div className="space-y-4">
            <Badge variant="secondary" className="gap-1.5">
              <Sparkles className="size-3" />
              AI-Powered Import
            </Badge>
            <div className="space-y-2">
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                AI CRM CSV Importer
              </h1>
              <p className="max-w-2xl text-base text-muted-foreground sm:text-lg">
                Upload your CRM export, preview the data locally, and confirm when ready to import.
              </p>
            </div>
          </div>
          <ThemeToggle />
        </header>

        <div className="space-y-6">
          <CsvUploadZone
            file={file}
            isParsing={isParsing}
            isImporting={isImporting}
            error={error}
            onFileSelect={handleFileSelect}
            onClear={handleClear}
          />

          {parsedCsv && !isParsing && (
            <CsvPreviewTable
              data={parsedCsv}
              isImporting={isImporting}
              onConfirmImport={handleConfirmImport}
            />
          )}

          {isImporting && <ImportLoadingOverlay />}

          {importResult && !isImporting && <ImportResults result={importResult} />}
        </div>
      </div>
    </div>
  );
}
