import { GoogleGenerativeAI } from '@google/generative-ai';

import { env } from '@/config/env';
import { buildCrmMappingPrompt } from '@/services/gemini.prompt';
import type { CsvRecord, ImportBatch } from '@/types/import';
import type { CrmLead, GeminiMapBatchResult, GeminiMapBatchesResult } from '@/types/crm';
import { AppError } from '@/utils/app-error';
import { sanitizeCrmLeads } from '@/utils/crm-validation';
import { extractJsonPayload } from '@/utils/extract-json';
import { isRetryableGeminiError, toUserFacingGeminiError, withRetry } from '@/utils/retry';

type GeminiLeadsResponse = {
  leads?: unknown[];
};

export class GeminiService {
  private readonly client: GoogleGenerativeAI | null;

  constructor() {
    this.client = env.geminiApiKey ? new GoogleGenerativeAI(env.geminiApiKey) : null;
  }

  private async generateMappingResponse(modelName: string, prompt: string): Promise<string> {
    if (!this.client) {
      throw new AppError('Gemini API key is not configured', 503);
    }

    const model = this.client.getGenerativeModel({
      model: modelName,
      generationConfig: {
        responseMimeType: 'application/json',
      },
    });

    const result = await model.generateContent(prompt);
    return result.response.text();
  }

  private getModelsToTry(): string[] {
    return [...new Set([env.geminiModel, env.geminiFallbackModel].filter(Boolean))];
  }

  async mapBatch(records: CsvRecord[]): Promise<GeminiMapBatchResult> {
    if (!this.client) {
      throw new AppError('Gemini API key is not configured', 503);
    }

    if (records.length === 0) {
      return { leads: [], skippedCount: 0 };
    }

    const prompt = buildCrmMappingPrompt(records);
    const modelsToTry = this.getModelsToTry();
    let lastError: unknown;

    for (const modelName of modelsToTry) {
      try {
        const responseText = await withRetry(
          () => this.generateMappingResponse(modelName, prompt),
          {
            maxAttempts: env.geminiMaxRetries,
            baseDelayMs: env.geminiRetryDelayMs,
          },
        );

        const parsed = extractJsonPayload<GeminiLeadsResponse>(responseText);
        const rawLeads = Array.isArray(parsed.leads) ? parsed.leads : [];
        const { leads, skippedCount } = sanitizeCrmLeads(rawLeads);

        if (modelName !== env.geminiModel) {
          console.warn(`[gemini] Used fallback model: ${modelName}`);
        }

        return { leads, skippedCount };
      } catch (error) {
        lastError = error;

        if (!isRetryableGeminiError(error)) {
          break;
        }

        console.warn(`[gemini] Model ${modelName} unavailable, trying next option...`);
      }
    }

    throw new AppError(toUserFacingGeminiError(lastError), 502);
  }

  async mapBatches(batches: ImportBatch[]): Promise<GeminiMapBatchesResult> {
    const mappedBatches: CrmLead[][] = [];
    let totalLeads = 0;
    let totalSkipped = 0;

    for (let index = 0; index < batches.length; index += 1) {
      const batch = batches[index];
      const result = await this.mapBatch(batch);
      mappedBatches.push(result.leads);
      totalLeads += result.leads.length;
      totalSkipped += result.skippedCount;

      if (index < batches.length - 1) {
        await sleep(env.geminiBatchDelayMs);
      }
    }

    return {
      batches: mappedBatches,
      totalLeads,
      totalSkipped,
    };
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export const geminiService = new GeminiService();
