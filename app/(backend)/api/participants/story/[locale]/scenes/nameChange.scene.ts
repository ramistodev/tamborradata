import { storyContentTypes, trends } from '@/app/types/api/story.types';
import type { ChapterBuilder } from '../types';
import { formatNumber, formatPercentage, toBasqueYear } from '../lib/format';
import { getNameChange } from '../lib/getNameChange';

const SHARE_TEXTS = {
  [trends.up]: 'nameChange.shareUp',
  [trends.down]: 'nameChange.shareDown',
  [trends.equal]: 'nameChange.shareEqual',
} as const;

const TITLES = {
  [trends.up]: 'nameChange.up',
  [trends.down]: 'nameChange.down',
  [trends.equal]: 'nameChange.equal',
} as const;

/** How the position moved between the first and the last participation. */
export const nameChangeChapter: ChapterBuilder = (context) => {
  const { person, locale, t } = context;
  const change = getNameChange(context);

  if (!change) return null;

  const { first, last, rankTrend, shareTrend, sharePercentage } = change;

  return {
    question: null,
    scenes: [
      {
        id: 'nameChange',
        title: t(TITLES[rankTrend], { rank: formatNumber(last.rank, locale) }),
        text: t(SHARE_TEXTS[shareTrend], {
          name: person.name,
          from: String(first.year),
          to: String(last.year),
          fromOf: toBasqueYear(first.year),
          toOf: toBasqueYear(last.year),
          change: formatPercentage(sharePercentage, locale, 1),
          previous: formatPercentage(first.share, locale, 2),
          current: formatPercentage(last.share, locale, 2),
        }),
        content: {
          type: storyContentTypes.figure,
          value: last.rank,
          previous: first.rank,
          trend: rankTrend,
        },
      },
    ],
  };
};
