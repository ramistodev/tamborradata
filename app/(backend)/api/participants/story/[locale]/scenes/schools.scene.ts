import { storyContentTypes, type StoryScene } from '@/app/types/api/story.types';
import type { ChapterBuilder, SchoolPresence, StoryContext } from '../types';
import { buildRangeInput } from '../lib/buildRangeInput';
import { toBasqueYear } from '../lib/format';
import { rankSchools } from '../lib/rankSchools';
import { hasMeaningfulRank, isRegular } from '../lib/rules';

const MIN_SCHOOLS_FOR_QUESTION = 5;
const RANGE_MARGIN = 3;
/** Schools in the ranking. The person's one takes the last place when it is lower. */
const TOP_SCHOOLS = 5;

/** The name and the surnames in the rest of the schools. */
export const schoolsChapter: ChapterBuilder = (context) => {
  const { person, nameSchools, surnames } = context;
  const reach = buildReach(
    'nameSchools',
    person.name,
    nameSchools,
    context.t('schools.regularText'),
    context
  );
  const ranking = buildSchoolRanking(context);

  return {
    question: buildQuestion(context),
    scenes: [
      reach,
      ...(ranking ? [ranking] : []),
      ...surnames.map(({ key, label, schools }) =>
        buildReach(`surnameSchools-${key}`, label, schools, context.t('schools.sameRule'), context)
      ),
    ],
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
function buildReach(
  id: string,
  label: string,
  schools: SchoolPresence[],
  text: string,
  { t }: StoryContext
): StoryScene {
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
    id,
    title: getTitle(),
    text,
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
  const args = { name: person.name, school: ranked[0].schoolName, rank: String(mine.position) };

  return {
    id: 'topSchools',
    title: mine.position === 1 ? t('schools.topMine', args) : t('schools.top', args),
    text: mine.position === 1 ? t('schools.topMineText') : t('schools.topText', args),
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
