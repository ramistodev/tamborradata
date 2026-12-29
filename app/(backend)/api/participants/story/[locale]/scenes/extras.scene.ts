import type { StoryChapter, StoryContext, StoryRankRow } from '../types';
import { buildRanking } from '../lib/buildRanking';
import { formatNumber, toBasqueYear } from '../lib/format';

/** With fewer schools, being among them says nothing. */
const MIN_SCHOOLS = 5;

/** Only for who has a rare name: there is little to tell about it. */
export const nameInitialChapter = (context: StoryContext) =>
  tellInitial('nameInitial', context.person.nameKey, context.nameInitials, context);

/** The same for the surnames, with the most common one. */
export const surnameInitialChapter = (context: StoryContext) =>
  tellInitial('surnameInitial', context.surnames[0]?.key ?? '', context.surnameInitials, context);

function tellInitial(
  id: 'nameInitial' | 'surnameInitial',
  key: string,
  initials: StoryRankRow[],
  { focus, locale, t }: StoryContext
): StoryChapter | null {
  const mine = initials.find(({ entity_key }) => entity_key === key[0]);
  if (!mine) return null;

  const letter = mine.entity_label ?? key[0].toUpperCase();

  return {
    question: null,
    scenes: [
      {
        id,
        title: t('extras.initial', { letter, rank: formatNumber(mine.rank, locale) }),
        text: t(`extras.${id}`, {
          letter,
          count: mine.value,
          year: String(focus.year),
          yearOf: toBasqueYear(focus.year),
        }),
        content: buildRanking(initials, mine.rank, letter),
      },
    ],
  };
}

/** Being among the biggest ones is worth telling to anyone. */
const TOP_SCHOOLS = 10;

/** The person's school among the ones of the edition. */
export function schoolSizeChapter({
  person,
  focus,
  focusSchools,
  hasLittleToTell,
  locale,
  t,
}: StoryContext): StoryChapter | null {
  const mine = focusSchools.find(({ entity_key }) => entity_key === person.schoolId);
  if (!mine || focusSchools.length < MIN_SCHOOLS) return null;
  if (!hasLittleToTell && mine.rank > TOP_SCHOOLS) return null;

  const args = { year: String(focus.year), yearOf: toBasqueYear(focus.year) };

  return {
    question: null,
    scenes: [
      {
        id: 'schoolSize',
        title: t('extras.schoolSize', { ...args, rank: formatNumber(mine.rank, locale) }),
        text: t('extras.schoolSizeText', { ...args, count: mine.value }),
        content: buildRanking(focusSchools, mine.rank, person.school.canonicalName),
      },
    ],
  };
}
