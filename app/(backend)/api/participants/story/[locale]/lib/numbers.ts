import { trends, type Trend } from '@/app/types/api/story.types';

export function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

export function getMedian(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);

  return sorted.length % 2 === 0 ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[middle];
}

export function getTrend(previous: number, current: number): Trend {
  if (current > previous) return trends.up;
  if (current < previous) return trends.down;
  return trends.equal;
}

/** Relative change, not the difference in percentage points. `previous` can never be zero. */
export function getPercentageChange(previous: number, current: number): number {
  return ((current - previous) / previous) * 100;
}
