'use client';

import {
  AlertCircle,
  CheckCircle2,
  FileSpreadsheet,
  Loader2,
  Upload,
  X,
} from 'lucide-react';
import * as React from 'react';
import { useDropzone } from 'react-dropzone';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatFileSize } from '@/lib/parse-csv';
import { cn } from '@/lib/utils';
import { CSV_CONFIG } from '@/types/csv';

type CsvUploadZoneProps = {
  file: File | null;
  isParsing: boolean;
  isImporting: boolean;
  error: string | null;
  onFileSelect: (file: File) => void;
  onClear: () => void;
};

export function CsvUploadZone({
  file,
  isParsing,
  isImporting,
  error,
  onFileSelect,
  onClear,
}: CsvUploadZoneProps) {
  const onDrop = React.useCallback(
    (acceptedFiles: File[]) => {
      const selected = acceptedFiles[0];
      if (selected) onFileSelect(selected);
    },
    [onFileSelect],
  );

  const isDisabled = isParsing || isImporting;

  const { getRootProps, getInputProps, isDragActive, isDragReject, open } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
    },
    maxSize: CSV_CONFIG.maxSizeBytes,
    maxFiles: 1,
    multiple: false,
    disabled: isDisabled,
    noClick: true,
    noKeyboard: true,
  });

  return (
    <Card className="overflow-hidden border-border/60 bg-card/50 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-lg">Upload CSV</CardTitle>
        <CardDescription>
          Drag and drop your file or browse to select a CSV for import.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          {...getRootProps()}
          className={cn(
            'relative flex min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 transition-all duration-300',
            isDragActive && !isDragReject && 'border-primary bg-primary/5 scale-[1.01]',
            isDragReject && 'border-destructive bg-destructive/5',
            !isDragActive && !file && 'border-border/80 hover:border-primary/50 hover:bg-muted/30',
            file && !isDisabled && 'border-primary/40 bg-primary/5',
            isDisabled && 'pointer-events-none border-primary/30 bg-muted/20',
          )}
        >
          <input {...getInputProps()} />

          {isParsing ? (
            <div className="flex flex-col items-center gap-4 text-center">
              <div className="relative">
                <div className="absolute inset-0 animate-ping rounded-full bg-primary/20" />
                <div className="relative flex size-14 items-center justify-center rounded-full bg-primary/10">
                  <Loader2 className="size-7 animate-spin text-primary" />
                </div>
              </div>
              <div>
                <p className="font-medium">Parsing CSV...</p>
                <p className="mt-1 text-sm text-muted-foreground">Analyzing columns and rows</p>
              </div>
            </div>
          ) : file ? (
            <div className="flex w-full max-w-md flex-col items-center gap-4 text-center">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10">
                <CheckCircle2 className="size-7 text-primary" />
              </div>
              <div className="min-w-0 space-y-1">
                <p className="truncate font-medium">{file.name}</p>
                <p className="text-sm text-muted-foreground">{formatFileSize(file.size)}</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                disabled={isDisabled}
                onClick={(event) => {
                  event.stopPropagation();
                  onClear();
                }}
              >
                <X className="size-4" />
                Remove file
              </Button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 text-center">
              <div
                className={cn(
                  'flex size-14 items-center justify-center rounded-2xl transition-colors',
                  isDragActive ? 'bg-primary/15' : 'bg-muted',
                )}
              >
                {isDragActive ? (
                  <FileSpreadsheet className="size-7 text-primary" />
                ) : (
                  <Upload className="size-7 text-muted-foreground" />
                )}
              </div>
              <div>
                <p className="font-medium">
                  {isDragActive ? 'Drop your CSV here' : 'Drag & drop your CSV file'}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  or click the button below to browse
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Button onClick={open} disabled={isDisabled} className="w-full sm:w-auto">
            <Upload />
            {file ? 'Choose different file' : 'Upload CSV'}
          </Button>
          <div className="flex flex-wrap gap-2">
            {CSV_CONFIG.acceptedExtensions.map((ext) => (
              <Badge key={ext} variant="secondary">
                {ext}
              </Badge>
            ))}
            <Badge variant="outline">Max {CSV_CONFIG.maxSizeLabel}</Badge>
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
