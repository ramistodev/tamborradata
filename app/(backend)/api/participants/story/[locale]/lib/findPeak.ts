import type { NameEdition } from '../types';

const MIN_COUNT = 30;
const MIN_EDITIONS = 4;
/** The peak has to beat the second edition by this much for a question about it to be fair. */
const CLEAR_RATIO = 1.05;

export const findClearPeak = (editions: NameEdition[]): NameEdition | null =>
  findPeak(editions, CLEAR_RATIO);

/** `null` when there are few data, or when the highest edition is missing schools. */
export function findPeak(editions: NameEdition[], minRatio = 1): NameEdition | null {
  const totalCount = editions.reduce((total, { count }) => total + count, 0);
  if (totalCount < MIN_COUNT || editions.length < MIN_EDITIONS) return null;

  const [first, second] = [...editions].sort((a, b) => b.share - a.share);

  return !first.isPartial && first.share >= second.share * minRatio ? first : null;
}
