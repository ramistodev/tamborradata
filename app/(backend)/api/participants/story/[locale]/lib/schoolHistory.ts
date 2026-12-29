import type { NameEdition, SchoolSize, StoryRankRow, StorySchoolSizeRow } from '../types';
import { getPercentageChange } from './numbers';

/** A school has to change this much for it to be worth telling. */
const MIN_CHANGE = 30;
const MIN_YEARS = 3;
/** With fewer participants, a few more or less are already a big percentage. */
const MIN_PARTICIPANTS = 10;

export interface SchoolChange {
  first: SchoolSize;
  last: SchoolSize;
  /** With sign. */
  percentage: number;
}

/** From the first edition of the person to the latest one, only when it is striking. */
export function getSchoolChange(
  history: SchoolSize[],
  editions: NameEdition[]
): SchoolChange | null {
  // With schools missing, the list of this one can be cut too
  const whole = history.filter(({ year }) =>
    editions.some((edition) => edition.year === year && !edition.isPartial)
  );
  const first = whole.find(({ year }) =>
    editions.some((edition) => edition.year === year && edition.isMine)
  );
  const last = whole.at(-1);

  if (!first || !last || last.year - first.year < MIN_YEARS) return null;
  if (Math.min(first.participants, last.participants) < MIN_PARTICIPANTS) return null;

  const percentage = getPercentageChange(first.participants, last.participants);

  return Math.abs(percentage) >= MIN_CHANGE ? { first, last, percentage } : null;
}

/** The schools of an edition, from the biggest to the smallest. */
export function rankSchoolSizes(sizes: StorySchoolSizeRow[], statisticId: string): StoryRankRow[] {
  return sizes
    .filter(({ statistic_id }) => statistic_id === statisticId)
    .sort(
      (a, b) => b.value - a.value || a.school.canonical_name.localeCompare(b.school.canonical_name)
    )
    .map(({ school_id, school, value }, index) => ({
      statistic_id: statisticId,
      entity_key: school_id,
      entity_label: school.canonical_name,
      rank: index + 1,
      value,
    }));
}
