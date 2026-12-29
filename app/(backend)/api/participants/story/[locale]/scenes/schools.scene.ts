import { storyContentTypes, type StoryScene } from '@/app/types/api/story.types';
import type { ChapterBuilder, StoryContext } from '../types';
import { buildRangeInput } from '../lib/buildRangeInput';
import { toBasqueYear } from '../lib/format';
import { rankSchools } from '../lib/rankSchools';
import { hasMeaningfulRank, isRegular } from '../lib/rules';

const MIN_SCHOOLS_FOR_QUESTION = 5;
const RANGE_MARGIN = 3;
/** Schools in the ranking. The person's one takes the last place when it is lower. */
const TOP_SCHOOLS = 5;

/** The name in the rest of the schools. */
export const schoolsChapter: ChapterBuilder = (context) => {
  const ranking = buildSchoolRanking(context);

  return {
    question: buildQuestion(context),
    scenes: [buildReach(context), ...(ranking ? [ranking] : [])],
  };
};

function buildQuestion({ person, editions, nameSchools, t }: StoryContext): StoryScene | null {
  const count = nameSchools.filter((school) => school.count > 0).length;
  const total = nameSchools.length;
  const from = editions[0].year;

  if (count < MIN_SCHOOLS_FOR_QUESTION) return null;

  return {
    id: 'nameSchoolsQuestion',
    title: t('schools.question', { name: person.name }),
    text: t('schools.questionText', { total, from: String(from), fromOf: toBasqueYear(from) }),
    content: {
      type: storyContentTypes.question,
      answer: String(count),
      feedback: {
        correct: t('schools.correct', { count }),
        almost: t('schools.almost', { count }),
        wrong: t('schools.wrong', { count }),
      },
      input: buildRangeInput(count, { min: 1, max: total, margin: RANGE_MARGIN }),
    },
  };
}

/** Appearing once in a school does not make a name common there, so both things are told apart. */
function buildReach({ person, nameSchools: schools, t }: StoryContext): StoryScene {
  const label = person.name;
  const total = schools.length;
  const present = schools.filter(({ count }) => count > 0).length;
  const regular = schools.filter(isRegular).length;

  const getTitle = () => {
    if (present === 1) return t('schools.onlyMine', { label });
    if (regular === 0) return t('schools.never', { label, present });
    if (regular * 2 >= total) return t('schools.common', { label, regular, total });
    return t('schools.uncommon', { label, present, regular });
  };

  return {
    id: 'nameSchools',
    title: getTitle(),
    // The groups already say it
    text: null,
    content: {
      type: storyContentTypes.groups,
      groups: [
        { label: t('schools.regular'), value: regular },
        { label: t('schools.occasional'), value: present - regular },
        { label: t('schools.absent'), value: total - present },
      ],
    },
  };
}

function getPlace(position: number) {
  if (position === 1) return 'first';
  if (position === 2) return 'second';
  return position === 3 ? 'third' : 'lower';
}

function buildSchoolRanking({
  person,
  nameTotal,
  nameSchools,
  t,
}: StoryContext): StoryScene | null {
  const ranked = rankSchools(nameSchools);
  const mine = ranked.find(({ schoolId }) => schoolId === person.schoolId);

  if (!mine || ranked.length < TOP_SCHOOLS || !hasMeaningfulRank(nameTotal.count)) return null;

  const top = ranked.slice(0, TOP_SCHOOLS);
  const rows = top.includes(mine) ? top : [...top.slice(0, -1), mine];
  const args = {
    name: person.name,
    school: ranked[0].schoolName,
    rank: String(mine.position),
    total: ranked.length,
  };
  const place = getPlace(mine.position);

  return {
    id: 'topSchools',
    title: t(`schools.${place}`, args),
    text: t(`schools.${place}Text`, args),
    content: {
      type: storyContentTypes.ranking,
      hasBefore: false,
      hasAfter: ranked.length > rows.length,
      rows: rows.map(({ schoolId, position, schoolName, count }) => ({
        rank: position,
        label: schoolName,
        value: count,
        isMine: schoolId === person.schoolId,
      })),
    },
  };
}
