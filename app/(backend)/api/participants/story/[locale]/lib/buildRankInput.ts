import {
  questionInputTypes,
  type OptionsInput,
  type QuestionOption,
  type RangeInput,
} from '@/app/types/api/story.types';
import type { Locale } from '@/app/types/locale';
import type { Random, StoryRankRow } from '../types';
import { buildRangeInput } from './buildRangeInput';
import { formatNumber } from './format';
import { pickRandom, randomInteger } from './random';

const RANGE_LENGTH = 30;
const RANGE_MARGIN = 2;
const OPTIONS = 3;
const MIN_GAP = 4;
const MAX_GAP = 10;

/** Asks for a position with a slider or with three options, at random. */
export function buildRankInput(
  answer: number,
  ranking: StoryRankRow[],
  random: Random,
  locale: Locale
): RangeInput | OptionsInput {
  const type = pickRandom(random, [questionInputTypes.range, questionInputTypes.options]);

  return type === questionInputTypes.range
    ? buildRange(answer, random)
    : buildOptions(answer, ranking, random, locale);
}

// The answer can be anywhere but the edges, so aiming at the middle is not a winning strategy
function buildRange(answer: number, random: Random): RangeInput {
  const before = randomInteger(random, RANGE_LENGTH * 0.1, RANGE_LENGTH * 0.9);
  const min = Math.max(1, answer - before);

  return buildRangeInput(answer, { min, max: min + RANGE_LENGTH, margin: RANGE_MARGIN });
}

function buildOptions(
  answer: number,
  ranking: StoryRankRow[],
  random: Random,
  locale: Locale
): OptionsInput {
  const tiedRanks = getTiedRanks(answer, ranking);
  const ranks = [answer];
  const lowerOptions = randomInteger(random, 0, OPTIONS - 1);

  for (let i = 0; i < lowerOptions; i++) {
    const rank = nextRank(ranks[0], -1, tiedRanks, random);
    if (rank < 1) break;
    ranks.unshift(rank);
  }

  while (ranks.length < OPTIONS) {
    ranks.push(nextRank(ranks[ranks.length - 1], 1, tiedRanks, random));
  }

  return { type: questionInputTypes.options, options: ranks.map((rank) => toOption(rank, locale)) };
}

// Names with the same count are in different positions only by alphabetical order, so offering one
// of those positions as a wrong answer would be unfair
function getTiedRanks(answer: number, ranking: StoryRankRow[]): Set<number> {
  const count = ranking.find(({ rank }) => rank === answer)?.value;

  return new Set(ranking.filter(({ value }) => value === count).map(({ rank }) => rank));
}

function nextRank(from: number, step: 1 | -1, excluded: Set<number>, random: Random): number {
  let rank = from + step * randomInteger(random, MIN_GAP, MAX_GAP);
  while (excluded.has(rank)) rank += step;

  return rank;
}

const toOption = (rank: number, locale: Locale): QuestionOption => ({
  value: String(rank),
  label: formatNumber(rank, locale),
});
