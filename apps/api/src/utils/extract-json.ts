import { AppError } from '@/utils/app-error';

export function extractJsonPayload<T>(raw: string): T {
  const trimmed = raw.trim();

  if (!trimmed) {
    throw new AppError('Gemini returned an empty response', 502);
  }

  const candidates = [trimmed, stripMarkdownCodeFence(trimmed)];

  for (const candidate of candidates) {
    try {
      return JSON.parse(candidate) as T;
    } catch {
      const extracted = extractFirstJsonValue(candidate);
      if (extracted) {
        try {
          return JSON.parse(extracted) as T;
        } catch {
          // try next candidate
        }
      }
    }
  }

  throw new AppError('Gemini returned invalid JSON', 502);
}

function stripMarkdownCodeFence(value: string): string {
  const fenceMatch = value.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenceMatch?.[1]?.trim() ?? value;
}

function extractFirstJsonValue(value: string): string | null {
  const startIndexes = ['{', '[']
    .map((char) => value.indexOf(char))
    .filter((index) => index >= 0);

  if (startIndexes.length === 0) {
    return null;
  }

  const start = Math.min(...startIndexes);
  const opener = value[start];
  const closer = opener === '{' ? '}' : ']';
  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let index = start; index < value.length; index += 1) {
    const char = value[index];

    if (inString) {
      if (escaped) {
        escaped = false;
        continue;
      }

      if (char === '\\') {
        escaped = true;
        continue;
      }

      if (char === '"') {
        inString = false;
      }

      continue;
    }

    if (char === '"') {
      inString = true;
      continue;
    }

    if (char === opener) {
      depth += 1;
      continue;
    }

    if (char === closer) {
      depth -= 1;

      if (depth === 0) {
        return value.slice(start, index + 1);
      }
    }
  }

  return null;
}
