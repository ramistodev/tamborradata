import {
  chartVariants,
  editionStatuses,
  questionInputTypes,
  storyContentTypes,
  type StoryScene,
} from '@/app/types/api/story.types';
import type { ChapterBuilder, StoryChapter, StoryContext, SurnameTotal } from '../types';
import { buildRanking } from '../lib/buildRanking';
import { buildRankInput } from '../lib/buildRankInput';
import { formatNumber, toBasqueYear } from '../lib/format';
import { hasMeaningfulRank, isOnlyMine } from '../lib/rules';

/** Two surnames are compared with each other; with a single one, its position is asked. */
export const surnamesChapter: ChapterBuilder = (context) => {
  const [first, second] = context.surnames;

  // Being the only one was already told
  if (!first || (!second && isOnlyMine(first.count, context.person))) return null;

  return second ? compareSurnames(first, second, context) : tellSurname(first, context);
};

function compareSurnames(
  winner: SurnameTotal,
  loser: SurnameTotal,
  context: StoryContext
): StoryChapter {
  const { person, editions, t } = context;
  const isTie = winner.count === loser.count;
  const firstYear = editions[0].year;
  // As the person writes them: the most common one first would give the answer away
  const [top, bottom] = winner.key === person.surnames[0].key ? [winner, loser] : [loser, winner];
  const position = buildPosition(winner, loser, context);

  return {
    // Knowing that one of them is only theirs gives the answer away
    question:
      isTie || isOnlyMine(loser.count, person)
        ? null
        : {
            id: 'surnamesQuestion',
            title: t('surnames.versus'),
            text: t('surnames.versusText'),
            content: {
              type: storyContentTypes.question,
              answer: winner.key,
              feedback: {
                correct: t('surnames.versusCorrect'),
                almost: null,
                wrong: t('surnames.versusWrong', { surname: winner.label }),
              },
              input: {
                type: questionInputTypes.versus,
                options: [
                  { value: top.key, label: top.label },
                  { value: bottom.key, label: bottom.label },
                ],
              },
            },
          },
    scenes: [
      {
        id: 'surnames',
        title: isTie ? t('surnames.tie') : t('surnames.winner', { surname: winner.label }),
        text: isTie
          ? t('surnames.tieText')
          : t('surnames.winnerText', {
              winner: winner.label,
              loser: loser.label,
              most: winner.count,
              least: loser.count,
              from: String(firstYear),
              fromOf: toBasqueYear(firstYear),
            }),
        content: {
          type: storyContentTypes.chart,
          variant: chartVariants.bars,
          hasBefore: false,
          hasAfter: false,
          points: [top, bottom].map((surname) => ({
            label: surname.label,
            value: surname.count,
            detail: null,
            status: editionStatuses.complete,
            isHighlighted: !isTie && surname === winner,
          })),
        },
      },
      ...(position ? [position] : []),
    ],
  };
}

function tellSurname(surname: SurnameTotal, context: StoryContext): StoryChapter {
  const { surnameRanking, random, locale, t } = context;
  const { label, count, rank } = surname;
  const position = buildPosition(surname, null, context);

  if (!position || rank === null) {
    return {
      question: null,
      scenes: [
        {
          id: 'surnameCount',
          title: t('surnames.count', { count, surname: label }),
          text: t('surnames.countText'),
          content: { type: storyContentTypes.figure, value: count, previous: null, trend: null },
        },
      ],
    };
  }

  return {
    question: {
      id: 'surnameRankQuestion',
      title: t('surnames.rank', { surname: label }),
      text: t('surnames.rankText', { count }),
      content: {
        type: storyContentTypes.question,
        answer: String(rank),
        feedback: {
          correct: t('surnames.rankCorrect', { rank: formatNumber(rank, locale) }),
          almost: t('surnames.rankAlmost', { rank: formatNumber(rank, locale) }),
          wrong: t('surnames.rankWrong', { rank: formatNumber(rank, locale) }),
        },
        input: buildRankInput(rank, surnameRanking, random, locale),
      },
    },
    scenes: [position],
  };
}

/** Where the surname is in the ranking of all the editions, and where the other one is. */
function buildPosition(
  { label: surname, count, rank }: SurnameTotal,
  other: SurnameTotal | null,
  { distinctSurnames, surnameRanking, locale, t }: StoryContext
): StoryScene | null {
  if (rank === null || !hasMeaningfulRank(count)) return null;

  const texts = [
    t('surnames.rankDetail', {
      surname,
      rank: formatNumber(rank, locale),
      total: distinctSurnames,
    }),
  ];
  if (other?.rank && hasMeaningfulRank(other.count)) {
    texts.push(
      t('surnames.rankOther', { surname: other.label, rank: formatNumber(other.rank, locale) })
    );
  }

  return {
    id: 'surnameRank',
    title: t('surnames.rankTitle', { surname, rank: formatNumber(rank, locale) }),
    text: texts.join(' '),
    content: buildRanking(surnameRanking, rank, surname),
  };
}
