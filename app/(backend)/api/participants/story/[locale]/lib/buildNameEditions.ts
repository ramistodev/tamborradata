import { statisticCategories } from '@/app/types/statistics';
import type { NameEdition, Person, PublishedStatistics, StoryRankRow } from '../types';
import { getStatisticId } from './buildPublishedStatistics';
import { getMedian } from './numbers';

/** An edition with fewer participations than this part of the usual ones is missing schools. */
const PARTIAL_EDITION_RATIO = 0.7;

/** Editions on each side the size is compared with: the Tamborrada grows over the decades. */
const NEIGHBOURS = 4;

/** How the name did in every edition with data. */
export function buildNameEditions(
  editions: PublishedStatistics[],
  ranks: StoryRankRow[],
  { nameKey, years }: Person
): NameEdition[] {
  return editions.map((edition, index) => {
    const around = editions.slice(Math.max(0, index - NEIGHBOURS), index + NEIGHBOURS + 1);
    const usualSize = getMedian(around.map(({ participants }) => participants));
    const statisticId = getStatisticId(edition, statisticCategories.topNames);
    // The ranking holds every name of the edition, so a missing one is a real zero
    const standing = findRank(ranks, statisticId, nameKey);
    const count = standing?.value ?? 0;

    return {
      year: edition.year!,
      participants: edition.participants,
      isPartial: edition.participants < usualSize * PARTIAL_EDITION_RATIO,
      isMine: years.includes(edition.year!),
      count,
      share: (count / edition.resolvedNames) * 100,
      rank: standing?.rank ?? null,
    };
  });
}

export function findRank(
  ranks: StoryRankRow[],
  statisticId: string,
  entityKey: string
): StoryRankRow | undefined {
  return ranks.find((rank) => rank.statistic_id === statisticId && rank.entity_key === entityKey);
}
