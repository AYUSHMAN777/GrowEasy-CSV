import type { NextFunction, Request, Response } from 'express';

import { isAppError } from '@/utils/app-error';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (isAppError(err)) {
    res.status(err.statusCode).json({
      error: err.message,
    });
    return;
  }

  if (err instanceof Error && err.name === 'MulterError') {
    const multerError = err as Error & { code?: string };

    if (multerError.code === 'LIMIT_FILE_SIZE') {
      res.status(400).json({ error: 'File exceeds the maximum allowed size' });
      return;
    }

    res.status(400).json({ error: multerError.message });
    return;
  }

  console.error(err);

  res.status(500).json({
    error: 'Internal server error',
  });
}
