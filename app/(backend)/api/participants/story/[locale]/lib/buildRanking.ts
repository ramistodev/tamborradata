import { storyContentTypes, type StoryRanking } from '@/app/types/api/story.types';
import type { StoryRankRow } from '../types';

const NEIGHBOURS = 3;

/** The closest positions, with the label the person's own list uses for theirs. */
export function buildRanking(ranking: StoryRankRow[], rank: number, label: string): StoryRanking {
  return {
    type: storyContentTypes.ranking,
    hasBefore: ranking.some((row) => row.rank < rank - NEIGHBOURS),
    hasAfter: ranking.some((row) => row.rank > rank + NEIGHBOURS),
    rows: ranking
      .filter((row) => Math.abs(row.rank - rank) <= NEIGHBOURS)
      .map((row) => ({
        rank: row.rank,
        label: row.rank === rank ? label : (row.entity_label ?? ''),
        value: row.value,
        isMine: row.rank === rank,
      })),
  };
}
