import type { Continuation } from '@/app/types/api/story.types';

const FADED = [0.18, 0.45, 0.75];

/** Opacity of a piece next to an edge with more behind, so the drawing does not end in a cut. */
export function getEdgeAlpha(
  index: number,
  total: number,
  { hasBefore, hasAfter }: Continuation
): number {
  const before = hasBefore ? (FADED[index] ?? 1) : 1;
  const after = hasAfter ? (FADED[total - 1 - index] ?? 1) : 1;

  return Math.min(before, after);
}
