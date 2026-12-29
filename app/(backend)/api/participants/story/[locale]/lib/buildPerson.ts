import type { Person, StoryParticipantRow } from '../types';

/**
 * `rows` go from the latest edition to the oldest: the latest spelling of the name wins. `years` can
 * have more editions, the ones of the same person written in another way.
 */
export function buildPerson(rows: StoryParticipantRow[], years: number[]): Person {
  const [{ school, resolution }] = rows;

  return {
    name: resolution.primary_name,
    nameKey: resolution.primary_name_key,
    surnames: resolution.surname_keys.map((key, index) => ({
      key,
      label: resolution.surnames[index],
    })),
    schoolId: school.id,
    school: { canonicalName: school.canonical_name, schoolKey: school.school_key },
    years,
  };
}
