export function calculateSuccessRate(imported: number, totalRecords: number): number {
  if (totalRecords <= 0) return 0;
  return Math.round((imported / totalRecords) * 1000) / 10;
}

export function formatSuccessRate(imported: number, totalRecords: number): string {
  return `${calculateSuccessRate(imported, totalRecords)}%`;
}
