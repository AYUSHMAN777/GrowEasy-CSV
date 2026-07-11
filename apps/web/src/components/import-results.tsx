'use client';

import { AlertTriangle } from 'lucide-react';

import { CrmResultsTable } from '@/components/crm/crm-results-table';
import { CrmStatCards } from '@/components/crm/crm-stat-cards';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { ImportResult } from '@/types/import';

type ImportResultsProps = {
  result: ImportResult;
};

export function ImportResults({ result }: ImportResultsProps) {
  return (
    <div className="space-y-6">
      <Card className="overflow-hidden border-border/60 bg-card/40 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="text-xl">Import Summary</CardTitle>
          <CardDescription className="truncate">{result.filename}</CardDescription>
        </CardHeader>
        <CardContent>
          <CrmStatCards result={result} />

          {result.failedRecords > 0 && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <span>
                {result.failedRecords.toLocaleString()} record
                {result.failedRecords === 1 ? '' : 's'} could not be mapped to CRM fields.
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      <CrmResultsTable result={result} />
    </div>
  );
}
