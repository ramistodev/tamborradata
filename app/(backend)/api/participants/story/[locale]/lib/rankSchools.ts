import type { SchoolPresence } from '../types';

export interface RankedSchool extends SchoolPresence {
  /** Schools with the same count share the position. */
  position: number;
}

/** The schools a name or a surname appears in, from the most to the fewest times. */
export function rankSchools(schools: SchoolPresence[]): RankedSchool[] {
  const counts = schools.map(({ count }) => count);

  return schools
    .filter(({ count }) => count > 0)
    .map((school) => ({
      ...school,
      position: counts.filter((count) => count > school.count).length + 1,
    }))
    .sort((a, b) => a.position - b.position || a.schoolName.localeCompare(b.schoolName));
}
