import {
  chartVariants,
  questionInputTypes,
  storyContentTypes,
  type ChartPoint,
  type DrawInput,
  type TimelineInput,
} from '@/app/types/api/story.types';
import type { ChapterBuilder, NameEdition } from '../types';
import { fillYears, getEvolutionWindow, toChartPoint } from '../lib/buildEvolution';
import { findClearPeak } from '../lib/findPeak';
import { formatPercentage, toBasqueYear } from '../lib/format';
import { pickRandom } from '../lib/random';

/** Fewer participations than this in the whole chart draw a flat line that tells nothing. */
const MIN_COUNT_FOR_CHART = 5;

/** Presence of the name around the person's editions, and the edition where it peaked. */
export const nameEvolutionChapter: ChapterBuilder = (context) => {
  const { person, locale, random, t } = context;
  const { from, to, editions } = getEvolutionWindow(context);
  const totalCount = editions.reduce((total, { count }) => total + count, 0);

  if (totalCount < MIN_COUNT_FOR_CHART) return null;

  const points = fillYears(editions, from, to).map(({ year, edition }) =>
    toChartPoint(year, edition, context)
  );
  const peak = findClearPeak(editions);
  const all = context.editions;
  const isWhole = editions.length === all.length;
  const text = peak
    ? t('nameEvolution.peak', {
        name: person.name,
        year: String(peak.year),
        yearOf: toBasqueYear(peak.year),
        share: formatPercentage(peak.share, locale, 2),
      })
    : t('nameEvolution.text', { name: person.name });
  const texts = { name: person.name, from: String(from), to: String(to) };

  const buildQuestion = ({ year }: NameEdition) => {
    const type = pickRandom(random, [questionInputTypes.timeline, questionInputTypes.draw]);
    const args = { year: String(year), yearOf: toBasqueYear(year) };

    return {
      id: 'nameEvolutionQuestion',
      title: t('nameEvolution.question', { name: person.name }),
      text: t(`nameEvolution.${type}`, texts),
      content: {
        type: storyContentTypes.question,
        answer: String(year),
        feedback: {
          correct: t('nameEvolution.correct', args),
          almost: null,
          wrong: t('nameEvolution.wrong', args),
        },
        input: buildInput(type, editions, points),
      },
    };
  };

  return {
    question: peak && buildQuestion(peak),
    scenes: [
      {
        id: 'nameEvolution',
        title: t('nameEvolution.title'),
        text: isWhole
          ? text
          : `${text} ${t('editions.shown', { shown: editions.length, total: all.length })}`,
        content: {
          type: storyContentTypes.chart,
          variant: chartVariants.line,
          points,
          hasBefore: from > all[0].year,
          hasAfter: to < all[all.length - 1].year,
        },
      },
    ],
  };
};

function buildInput(
  type: TimelineInput['type'] | DrawInput['type'],
  editions: NameEdition[],
  points: ChartPoint[]
): TimelineInput | DrawInput {
  return type === questionInputTypes.timeline
    ? { type, years: editions.map(({ year }) => year) }
    : { type, points };
}
