import type { ImportPipelineResult, ImportResult } from '@/types/import';
import { IMPORT_CONFIG } from '@/types/import';
import { geminiService } from '@/services/gemini.service';
import { AppError } from '@/utils/app-error';
import { chunkArray } from '@/utils/batch';
import { parseCsvBuffer } from '@/utils/parse-csv';

export class ImportService {
  processCsvFile(file: Express.Multer.File): ImportResult {
    if (!file) {
      throw new AppError('CSV file is required. Use the "file" field in multipart form data.', 400);
    }

    if (!file.buffer?.length) {
      throw new AppError('Uploaded CSV file is empty', 400);
    }

    const { records, columns } = parseCsvBuffer(file.buffer);
    const batches = chunkArray(records, IMPORT_CONFIG.batchSize);

    return {
      filename: file.originalname,
      totalRows: records.length,
      totalColumns: columns.length,
      columns,
      batchSize: IMPORT_CONFIG.batchSize,
      batchCount: batches.length,
      batches,
    };
  }

  async processImportWithAi(file: Express.Multer.File): Promise<ImportPipelineResult> {
    const startedAt = Date.now();
    const parsed = this.processCsvFile(file);
    const geminiResult = await geminiService.mapBatches(parsed.batches);
    const leads = geminiResult.batches.flat();

    const totalRecords = parsed.totalRows;
    const imported = leads.length;
    const skipped = geminiResult.totalSkipped;
    const failedRecords = Math.max(0, totalRecords - imported - skipped);

    return {
      filename: parsed.filename,
      totalRecords,
      imported,
      skipped,
      failedRecords,
      processingTimeMs: Date.now() - startedAt,
      leads,
    };
  }
}

export const importService = new ImportService();
