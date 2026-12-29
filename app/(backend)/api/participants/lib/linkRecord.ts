import type { StoryLink } from '../../../../types/api/participants.types';
import type { Candidate } from '../types';
import { isSubsequence } from './isSubsequence';

/** Years between the first and the last edition a child can take part in. */
const MAX_YEARS_APART = 12;

/** Every edition of the same spelling of a name. */
interface Spelling extends Pick<Candidate, 'name' | 'nameKey' | 'names' | 'surnames'> {
  years: number[];
}

/**
 * The editions a story tells. The same person can be written in several ways in the same school:
 *
 * - With one given name more or less and the same surnames. They are joined.
 * - Without the second surname. It can be someone else, so it is only offered.
 *
 * With several people it could belong to, nothing is joined nor offered. `candidates` need every
 * record of the school with the first given name and the first surname of the person.
 */
export function linkRecord(nameKey: string, candidates: Candidate[]): StoryLink | null {
  const spellings = groupSpellings(candidates);
  const mine = spellings.find((spelling) => spelling.nameKey === nameKey);
  if (!mine) return null;

  const twin = findTwin(mine, spellings);
  const nameKeys = twin ? [mine.nameKey, twin.nameKey] : [mine.nameKey];
  const years = joinYears(mine.years, twin?.years ?? []);
  const possible = findPossible(mine, { nameKeys, years }, spellings);

  return { nameKeys, years, possible };
}

function groupSpellings(candidates: Candidate[]): Spelling[] {
  const spellings = new Map<string, Spelling>();

  for (const { name, nameKey, names, surnames, year } of candidates) {
    const years = spellings.get(nameKey)?.years ?? [];
    spellings.set(nameKey, { name, nameKey, names, surnames, years: joinYears(years, [year]) });
  }

  return [...spellings.values()];
}

/** The other spelling with the same surnames, when each one is the only option of the other. */
function findTwin(mine: Spelling, spellings: Spelling[]): Spelling | null {
  const findOptions = (spelling: Spelling) =>
    spellings.filter(
      (other) =>
        other.nameKey !== spelling.nameKey &&
        isComplete(other) &&
        other.surnames.join() === spelling.surnames.join() &&
        haveSameNames(spelling, other)
    );

  if (!isComplete(mine)) return null;

  const [twin, ...others] = findOptions(mine);
  if (!twin || others.length > 0 || findOptions(twin).length > 1) return null;

  return canBeTheSame(mine.years, twin.years) ? twin : null;
}

function findPossible(
  mine: Spelling,
  { nameKeys, years }: Pick<StoryLink, 'nameKeys' | 'years'>,
  spellings: Spelling[]
): StoryLink['possible'] {
  if (!isComplete(mine)) return null;

  const isShorter = (short: Spelling, whole: Spelling) =>
    !isComplete(short) &&
    isComplete(whole) &&
    short.surnames[0] === whole.surnames[0] &&
    haveSameNames(short, whole);

  const [possible, ...others] = spellings.filter((spelling) => isShorter(spelling, mine));
  if (!possible || others.length > 0) return null;

  const owners = spellings.filter((spelling) => isShorter(possible, spelling));
  const isOnlyMine = owners.every(({ nameKey }) => nameKeys.includes(nameKey));

  return isOnlyMine && canBeTheSame(years, possible.years)
    ? { name: possible.name, nameKey: possible.nameKey, years: possible.years }
    : null;
}

const isComplete = ({ surnames }: Spelling) => surnames.length > 1;

/** The statistics are about the first given name, so it can never be the one that is missing. */
const haveSameNames = ({ names: a }: Spelling, { names: b }: Spelling) =>
  a[0] === b[0] && (isSubsequence(a, b) || isSubsequence(b, a));

/** Nobody is twice in the list of a year. */
function canBeTheSame(years: number[], others: number[]): boolean {
  const all = joinYears(years, others);

  return (
    all.length === years.length + others.length && all[all.length - 1] - all[0] <= MAX_YEARS_APART
  );
}

const joinYears = (years: number[], others: number[]): number[] =>
  [...new Set([...years, ...others])].sort((a, b) => a - b);
