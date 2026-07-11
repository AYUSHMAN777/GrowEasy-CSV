const RETRYABLE_PATTERN =
  /503|429|high demand|overloaded|fetch failed|UNAVAILABLE|Resource exhausted|rate limit/i;

export function isRetryableGeminiError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return RETRYABLE_PATTERN.test(message);
}

export function toUserFacingGeminiError(error: unknown): string {
  const message = error instanceof Error ? error.message : 'Gemini request failed';

  if (/high demand|503 Service Unavailable|overloaded/i.test(message)) {
    return 'Gemini is temporarily overloaded. Please wait a moment and try again.';
  }

  if (/429|rate limit/i.test(message)) {
    return 'Gemini rate limit reached. Please wait a moment and try again.';
  }

  if (/404 Not Found|is not found/i.test(message)) {
    return 'Configured Gemini model is not available. Check GEMINI_MODEL in your .env file.';
  }

  return `Gemini mapping failed: ${message}`;
}

export async function withRetry<T>(
  operation: () => Promise<T>,
  options: { maxAttempts?: number; baseDelayMs?: number } = {},
): Promise<T> {
  const maxAttempts = options.maxAttempts ?? 3;
  const baseDelayMs = options.baseDelayMs ?? 1000;

  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;

      const isLastAttempt = attempt === maxAttempts;
      if (isLastAttempt || !isRetryableGeminiError(error)) {
        throw error;
      }

      const delayMs = baseDelayMs * 2 ** (attempt - 1);
      await sleep(delayMs);
    }
  }

  throw lastError;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}
