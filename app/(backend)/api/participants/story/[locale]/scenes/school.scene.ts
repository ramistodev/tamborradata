import {
  questionInputTypes,
  storyContentTypes,
  trends,
  type StoryScene,
  type Trend,
} from '@/app/types/api/story.types';
import type {
  ChapterBuilder,
  SchoolEdition,
  SchoolPresence,
  StoryContext,
  StoryRankRow,
} from '../types';
import { buildRanking } from '../lib/buildRanking';
import { findSchool } from '../lib/buildSchoolPresence';
import { formatNumber, toBasqueYear } from '../lib/format';
import { getTrend } from '../lib/numbers';
import { hasMeaningfulSchoolRank } from '../lib/rules';

const MIN_TAPS = 2;
const MAX_TAPS = 8;
/** Taps allowed: some more than the highest answer, so the limit does not give it away. */
const TAPS_LIMIT = 12;

/** The name inside the person's school: how it changed, or how many there were in one edition. */
export const schoolChapter: ChapterBuilder = (context) => {
  const { schoolEditions } = context;

  if (schoolEditions.length === 0) return null;

  const first = schoolEditions[0];
  const last = schoolEditions[schoolEditions.length - 1];

  if (first === last) {
    return {
      question: buildTapsQuestion(last, context),
      scenes: [buildDots(last, context), ...buildPositions(context)],
    };
  }

  const trend = getTrend(first.sameName.count, last.sameName.count);

  return {
    question: buildTrendQuestion(first, last, trend, context),
    scenes: [
      buildChange(first, last, trend, context),
      buildDots(last, context),
      ...buildPositions(context),
    ],
  };
};

function buildTapsQuestion(
  { year, sameName: { count } }: SchoolEdition,
  { person, t }: StoryContext
): StoryScene | null {
  if (count < MIN_TAPS || count > MAX_TAPS) return null;

  return {
    id: 'schoolCountQuestion',
    title: t('school.taps', {
      name: person.name,
      year: String(year),
      yearOf: toBasqueYear(year),
    }),
    text: t('school.tapsText', { school: person.school.canonicalName }),
    content: {
      type: storyContentTypes.question,
      answer: String(count),
      feedback: {
        correct: t('school.tapsCorrect', { count }),
        almost: null,
        wrong: t('school.tapsWrong', { count }),
      },
      input: { type: questionInputTypes.taps, max: TAPS_LIMIT },
    },
  };
}

function buildTrendQuestion(
  first: SchoolEdition,
  last: SchoolEdition,
  trend: Trend,
  { person, t }: StoryContext
): StoryScene {
  return {
    id: 'schoolChangeQuestion',
    title: t('school.trend', { name: person.name, ...getYearArgs(first, last) }),
    text: t('school.trendText', { school: person.school.canonicalName }),
    content: {
      type: storyContentTypes.question,
      answer: trend,
      feedback: { correct: t('school.correct'), almost: null, wrong: t('school.wrong') },
      input: {
        type: questionInputTypes.options,
        options: [
          { value: trends.up, label: t('school.more') },
          { value: trends.equal, label: t('school.same') },
          { value: trends.down, label: t('school.less') },
        ],
      },
    },
  };
}

function buildChange(
  first: SchoolEdition,
  last: SchoolEdition,
  trend: Trend,
  { person, t }: StoryContext
): StoryScene {
  const previous = first.sameName.count;
  const current = last.sameName.count;

  return {
    id: 'schoolChange',
    title: t(`school.${trend}`, { name: person.name, ...getYearArgs(first, last) }),
    text: t('school.changeText', {
      name: person.name,
      school: person.school.canonicalName,
      previous,
      current,
      ...getYearArgs(first, last),
    }),
    content: { type: storyContentTypes.figure, value: current, previous, trend },
  };
}

function buildDots(
  { year, participants, sameName: { count } }: SchoolEdition,
  { person, t }: StoryContext
): StoryScene {
  return {
    id: 'schoolCount',
    title: t('school.dots', { count, name: person.name }),
    text: t('school.dotsText', {
      count,
      school: person.school.canonicalName,
      year: String(year),
      yearOf: toBasqueYear(year),
      total: participants,
    }),
    content: { type: storyContentTypes.dots, total: participants, highlighted: count },
  };
}

/** Where the name and the surnames are among the ones of the school, with every edition together. */
function buildPositions(context: StoryContext): StoryScene[] {
  const { person, nameSchools, schoolNameRanking, schoolSurnameRanking, surnames, t } = context;
  const name = findSchool(nameSchools, person.schoolId);
  const [surname, other] = surnames
    .map(({ label, schools }) => ({ label, presence: findSchool(schools, person.schoolId) }))
    .sort((a, b) => (b.presence?.count ?? 0) - (a.presence?.count ?? 0));
  const scenes: StoryScene[] = [];

  // Someone who is the only one with their name already knows it from the previous scene
  if (name && name.count > 1) {
    scenes.push(buildPosition('schoolName', person.name, name, schoolNameRanking, context));
  }

  if (surname?.presence && surname.presence.count > 0) {
    const scene = buildPosition(
      'schoolSurname',
      surname.label,
      surname.presence,
      schoolSurnameRanking,
      context
    );
    const otherCount = other?.presence?.count;

    scenes.push(
      otherCount
        ? {
            ...scene,
            text: `${scene.text} ${t('school.other', { surname: other.label, count: otherCount })}`,
          }
        : scene
    );
  }

  return scenes;
}

/** With only a few, the count: the position would depend on the alphabet. */
function buildPosition(
  id: string,
  label: string,
  { schoolName: school, count, rank, editions, totalEditions: total }: SchoolPresence,
  ranking: StoryRankRow[],
  { locale, t }: StoryContext
): StoryScene {
  if (rank !== null && hasMeaningfulSchoolRank(count)) {
    return {
      id,
      title: t('school.position', { label, rank: formatNumber(rank, locale) }),
      text: t(editions === total ? 'school.timesAlways' : 'school.times', {
        count,
        school,
        editions,
        total,
      }),
      content: buildRanking(ranking, rank, label),
    };
  }

  return {
    id,
    title: t('school.count', { label, count }),
    text: t(getPresenceKey(editions, total), { school, editions, total }),
    content: { type: storyContentTypes.figure, value: count, previous: null, trend: null },
  };
}

function getPresenceKey(editions: number, total: number) {
  if (total === 1) return 'school.onlyEdition';
  return editions === total ? 'school.always' : 'school.some';
}

const getYearArgs = (first: SchoolEdition, last: SchoolEdition) => ({
  from: String(first.year),
  to: String(last.year),
  fromOf: toBasqueYear(first.year),
  toOf: toBasqueYear(last.year),
});
