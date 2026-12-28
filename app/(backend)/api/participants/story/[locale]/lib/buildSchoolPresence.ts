import type { SchoolPresence, StorySchoolRankRow, StorySchoolSizeRow } from '../types';

/**
 * How a name or a surname did in every school. The editions of each school are the ones with data
 * for it, so a school that did not take part, or is missing from a list, is not held against it.
 */
export function buildSchoolPresence(
  sizes: StorySchoolSizeRow[],
  ranks: StorySchoolRankRow[],
  globalStatisticId: string
): SchoolPresence[] {
  const presences = new Map<string, SchoolPresence>();

  for (const { school_id: schoolId, school } of sizes) {
    const presence = presences.get(schoolId) ?? {
      schoolId,
      schoolName: school.canonical_name,
      count: 0,
      rank: null,
      editions: 0,
      totalEditions: 0,
    };
    presence.totalEditions++;
    presences.set(schoolId, presence);
  }

  for (const { group_school_id, statistic_id, value, rank } of ranks) {
    const presence = presences.get(group_school_id);
    if (!presence) continue;

    if (statistic_id === globalStatisticId) {
      presence.count = value;
      presence.rank = rank;
    } else {
      presence.editions++;
    }
  }

  return [...presences.values()];
}

export const findSchool = (
  schools: SchoolPresence[],
  schoolId: string
): SchoolPresence | undefined => schools.find((school) => school.schoolId === schoolId);
