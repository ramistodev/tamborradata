import type { Trend } from '@/app/types/api/story.types';
import type { NameEdition, StoryContext } from '../types';
import { getPercentageChange, getTrend, roundTo } from './numbers';
import { hasMeaningfulRank } from './rules';

const CHANGE_DECIMALS = 1;

export interface NameChange {
  first: NameEdition & { rank: number };
  last: NameEdition & { rank: number };
  /** `up` when the name got closer to the first position. */
  rankTrend: Trend;
  shareTrend: Trend;
  /** Relative change of the share, without sign. */
  sharePercentage: number;
}

/**
 * From the first to the last participation. Partial editions are left out: with schools missing,
 * their positions cannot be compared with the rest.
 */
export function getNameChange({ editions }: StoryContext): NameChange | null {
  const comparable = editions.filter(
    (edition): edition is NameEdition & { rank: number } =>
      edition.isMine && !edition.isPartial && edition.rank !== null
  );

  if (comparable.length < 2) return null;

  const first = comparable[0];
  const last = comparable[comparable.length - 1];

  if (!hasMeaningfulRank(first.count) || !hasMeaningfulRank(last.count)) return null;

  const change = roundTo(getPercentageChange(first.share, last.share), CHANGE_DECIMALS);

  return {
    first,
    last,
    rankTrend: getTrend(last.rank, first.rank),
    shareTrend: getTrend(0, change),
    sharePercentage: Math.abs(change),
  };
}
