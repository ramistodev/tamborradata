import { storyContentTypes } from '@/app/types/api/story.types';
import type { ChapterBuilder } from '../types';
import { buildRanking } from '../lib/buildRanking';
import { buildRankInput } from '../lib/buildRankInput';
import { formatNumber, toBasqueYear } from '../lib/format';
import { hasMeaningfulRank } from '../lib/rules';

/** Position of the name in one of the person's editions, or only its count when it is a rare one. */
export const nameRankChapter: ChapterBuilder = ({
  person,
  focus,
  nameTotal,
  nameRanking,
  random,
  locale,
  t,
}) => {
  const { name } = person;
  const { count, rank } = focus;
  const year = String(focus.year);
  const yearOf = toBasqueYear(focus.year);

  if (rank === null) return null;

  const overall = hasMeaningfulRank(nameTotal.count)
    ? ` ${t('nameTotal.overall', { rank: formatNumber(nameTotal.rank, locale) })}`
    : '';

  if (!hasMeaningfulRank(count)) {
    // The whole name was already told with its total
    if (count === nameTotal.count) return null;

    return {
      question: null,
      scenes: [
        {
          id: 'nameCount',
          title: t('nameCount.title', { count, name }),
          text: t('nameCount.text', { year, yearOf, total: focus.participants }) + overall,
          content: { type: storyContentTypes.figure, value: count, previous: null, trend: null },
        },
      ],
    };
  }

  return {
    question: {
      id: 'nameRankQuestion',
      title: t('nameRank.question', { year, yearOf, name }),
      text: t('nameRank.questionText', { count, name }),
      content: {
        type: storyContentTypes.question,
        answer: String(rank),
        feedback: {
          correct: t('nameRank.correct', { rank: formatNumber(rank, locale) }),
          almost: t('nameRank.almost', { rank: formatNumber(rank, locale) }),
          wrong: t('nameRank.wrong', { rank: formatNumber(rank, locale) }),
        },
        input: buildRankInput(rank, nameRanking, random, locale),
      },
    },
    scenes: [
      {
        id: 'nameRank',
        title: t('nameRank.title', { name, rank: formatNumber(rank, locale) }),
        text: t('nameRank.text', { year, yearOf }) + overall,
        content: buildRanking(nameRanking, rank, name),
      },
    ],
  };
};
