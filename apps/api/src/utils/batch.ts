import { AppError } from '@/utils/app-error';

export function chunkArray<T>(items: T[], size: number): T[][] {
  if (size <= 0) {
    throw new AppError('Batch size must be greater than zero', 500, false);
  }

  const batches: T[][] = [];

  for (let index = 0; index < items.length; index += size) {
    batches.push(items.slice(index, index + size));
  }

  return batches;
}
