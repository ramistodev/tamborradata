import { storyContentTypes } from '@/app/types/api/story.types';
import type { ChapterBuilder } from '../types';
import { hasMeaningfulRank } from '../lib/rules';

/** How many times the name appears. Its position is told after asking for the one of an edition. */
export const nameTotalChapter: ChapterBuilder = ({
  person,
  editions,
  nameTotal,
  distinctNames,
  t,
}) => {
  const { count } = nameTotal;

  return {
    question: null,
    scenes: [
      {
        id: 'nameTotal',
        title: t('nameTotal.title', { count, name: person.name, from: String(editions[0].year) }),
        text: hasMeaningfulRank(count)
          ? t('nameTotal.distinct', { total: distinctNames })
          : t('nameTotal.rare', { count }),
        content: { type: storyContentTypes.figure, value: count, previous: null, trend: null },
      },
    ],
  };
};
