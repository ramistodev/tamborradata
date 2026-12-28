/** Part of the progress a piece is in, from 0 to 1. */
export const phase = (progress: number, start: number, end: number): number =>
  Math.min(1, Math.max(0, (progress - start) / (end - start)));

/** The same for one of several pieces that start one after another. */
export function staggered(
  progress: number,
  [start, end]: [number, number],
  index: number,
  total: number
): number {
  const length = (end - start) / 2;
  const delay = total > 1 ? (index / (total - 1)) * length : 0;

  return phase(progress, start + delay, start + delay + length);
}

export const easeOut = (ratio: number): number => 1 - (1 - ratio) ** 3;

/** It goes a bit too far and comes back. */
export const spring = (ratio: number): number =>
  1 + 2.7 * (ratio - 1) ** 3 + 1.7 * (ratio - 1) ** 2;
