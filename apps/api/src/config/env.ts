import dotenv from 'dotenv';
import path from 'path';

const apiRoot = path.resolve(__dirname, '../..');
dotenv.config({ path: path.join(apiRoot, '.env'), override: true });

const nodeEnv = process.env.NODE_ENV ?? 'development';
const isProduction = nodeEnv === 'production';

function requireEnv(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (!value && isProduction) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value ?? '';
}

export const env = {
  port: Number(process.env.PORT ?? 4000),
  nodeEnv,
  isProduction,
  corsOrigin: requireEnv('CORS_ORIGIN', 'http://localhost:3000'),
  geminiApiKey: requireEnv('GEMINI_API_KEY', ''),
  geminiModel: process.env.GEMINI_MODEL ?? 'gemini-3.5-flash',
  geminiFallbackModel: process.env.GEMINI_FALLBACK_MODEL ?? 'gemini-3.1-flash-lite',
  geminiMaxRetries: Number(process.env.GEMINI_MAX_RETRIES ?? 3),
  geminiRetryDelayMs: Number(process.env.GEMINI_RETRY_DELAY_MS ?? 1500),
  geminiBatchDelayMs: Number(process.env.GEMINI_BATCH_DELAY_MS ?? 500),
} as const;

if (!env.geminiApiKey && !isProduction) {
  console.warn('[env] GEMINI_API_KEY is not set. POST /api/import will return 503.');
} else if (!isProduction) {
  console.log(
    `[env] Gemini model: ${env.geminiModel} (fallback: ${env.geminiFallbackModel})`,
  );
}
