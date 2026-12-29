import 'server-only';
import { linkRecord } from '../../../lib/linkRecord';
import { toCandidate } from '../../../lib/toCandidate';
import { fetchParticipants } from '../../../repo/participants.repo';
import type { StoryParams, StoryParticipantRow } from '../types';

/** Every edition of the person, also the ones where the name was written in another way. */
export async function findStoryYears(
  participations: StoryParticipantRow[],
  { nameKey, schoolKey, includePossible }: Omit<StoryParams, 'locale'>
): Promise<number[]> {
  const [{ resolution }] = participations;
  const years = participations.map(({ year }) => year).sort((a, b) => a - b);
  const [firstName] = resolution.name_keys;
  const [firstSurname] = resolution.surname_keys;
  if (!firstName || !firstSurname) return years;

  const relatives = await fetchParticipants([firstName, firstSurname], schoolKey);
  const link = linkRecord(nameKey, relatives.map(toCandidate));
  // What the user says is only believed when the lists agree
  const possibleYears = includePossible ? (link?.possible?.years ?? []) : [];

  return [...(link?.years ?? years), ...possibleYears].sort((a, b) => a - b);
}
