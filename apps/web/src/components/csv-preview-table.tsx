'use client';

import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Columns3,
  Rows3,
  Search,
} from 'lucide-react';
import * as React from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { CSV_CONFIG, type CsvRow, type ParsedCsv } from '@/types/csv';

type CsvPreviewTableProps = {
  data: ParsedCsv;
  isImporting: boolean;
  onConfirmImport: () => void;
};

export function CsvPreviewTable({ data, isImporting, onConfirmImport }: CsvPreviewTableProps) {
  const [globalFilter, setGlobalFilter] = React.useState('');

  const columns = React.useMemo<ColumnDef<CsvRow>[]>(
    () =>
      data.headers.map((header) => ({
        accessorKey: header,
        header,
        cell: ({ getValue }) => {
          const value = getValue<string>();
          return (
            <span className="block max-w-[240px] truncate" title={value ?? ''}>
              {value ?? '—'}
            </span>
          );
        },
      })),
    [data.headers],
  );

  const table = useReactTable({
    data: data.previewRows,
    columns,
    state: { globalFilter },
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: { pageSize: CSV_CONFIG.pageSize },
    },
  });

  const filteredRowCount = table.getFilteredRowModel().rows.length;
  const showingPreviewOnly = data.totalRows > CSV_CONFIG.previewRowLimit;

  return (
    <Card className="overflow-hidden border-border/60 bg-card/50 backdrop-blur-sm">
      <CardHeader className="space-y-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg">Preview</CardTitle>
            <CardDescription className="truncate">{data.filename}</CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="gap-1.5">
              <Rows3 className="size-3" />
              {data.totalRows.toLocaleString()} rows
            </Badge>
            <Badge variant="secondary" className="gap-1.5">
              <Columns3 className="size-3" />
              {data.totalColumns.toLocaleString()} columns
            </Badge>
            {showingPreviewOnly && (
              <Badge variant="outline">Showing first {CSV_CONFIG.previewRowLimit} rows</Badge>
            )}
          </div>
        </div>

        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search preview rows..."
            value={globalFilter}
            onChange={(event) => setGlobalFilter(event.target.value)}
            disabled={isImporting}
            className="pl-9"
          />
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="rounded-xl border border-border/60">
          <div className="max-h-[420px] overflow-auto">
            <Table>
              <TableHeader className="sticky top-0 z-10 bg-muted/95 backdrop-blur supports-[backdrop-filter]:bg-muted/80">
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id} className="hover:bg-transparent">
                    {headerGroup.headers.map((header) => (
                      <TableHead key={header.id} className="bg-muted/95">
                        {header.isPlaceholder
                          ? null
                          : flexRender(header.column.columnDef.header, header.getContext())}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows.length > 0 ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow key={row.id}>
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id}>
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={columns.length || 1}
                      className="h-24 text-center text-muted-foreground"
                    >
                      No rows match your search.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {filteredRowCount.toLocaleString()} of{' '}
            {data.previewRows.length.toLocaleString()} preview rows
            {showingPreviewOnly && ` (${data.totalRows.toLocaleString()} total in file)`}
          </p>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="size-8"
              onClick={() => table.setPageIndex(0)}
              disabled={isImporting || !table.getCanPreviousPage()}
            >
              <ChevronsLeft className="size-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="size-8"
              onClick={() => table.previousPage()}
              disabled={isImporting || !table.getCanPreviousPage()}
            >
              <ChevronLeft className="size-4" />
            </Button>
            <span className="min-w-[100px] text-center text-sm text-muted-foreground">
              Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount() || 1}
            </span>
            <Button
              variant="outline"
              size="icon"
              className="size-8"
              onClick={() => table.nextPage()}
              disabled={isImporting || !table.getCanNextPage()}
            >
              <ChevronRight className="size-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="size-8"
              onClick={() => table.setPageIndex(table.getPageCount() - 1)}
              disabled={isImporting || !table.getCanNextPage()}
            >
              <ChevronsRight className="size-4" />
            </Button>
          </div>
        </div>

        <div className="flex justify-end border-t border-border/60 pt-4">
          <Button
            size="lg"
            onClick={onConfirmImport}
            disabled={isImporting}
            className={cn('w-full sm:w-auto')}
          >
            {isImporting ? 'Importing...' : 'Confirm Import'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
