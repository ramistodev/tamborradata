import 'server-only';
import { fetchParticipants } from '../repo/participants.repo';
import { matchTypes, ParticipantsResponse } from '../../../../types/api/participants.types';
import { dropCoveredIncompletes } from '../lib/dropCoveredIncompletes';
import { groupRecords } from '../lib/groupRecords';
import { linkRecord } from '../lib/linkRecord';
import { matchCandidate } from '../lib/matchCandidate';
import { toUnits } from '../lib/particles';
import { toCandidate } from '../lib/toCandidate';
import type { Candidate, Match } from '../types';

export async function participantsService(
  tokens: string[],
  schoolKey: string
): Promise<ParticipantsResponse[]> {
  const units = toUnits(tokens);
  const candidates = (await fetchParticipants(units, schoolKey)).map(toCandidate);

  const matches = candidates
    .map((candidate) => ({ candidate, matchType: matchCandidate(units, candidate) }))
    .filter(({ matchType }) => matchType !== matchTypes.incompatible);

  const records = groupRecords(dropCoveredIncompletes(matches));
  const relatives = await fetchRelatives(units, schoolKey, { candidates, matches });

  // No matches is a valid answer, not an error: it resolves to an empty list
  return records.map((record) => ({
    ...record,
    // Every record comes from the candidates, so it is always among them
    story: linkRecord(record.nameKey, relatives)!,
  }));
}

/**
 * Whoever shares the first given name and the first surname with a match. They already are among the
 * candidates unless the first given name was not typed.
 */
async function fetchRelatives(
  units: string[],
  schoolKey: string,
  { candidates, matches }: { candidates: Candidate[]; matches: Match[] }
): Promise<Candidate[]> {
  const missing = new Set(
    matches.map(({ candidate }) => candidate.names[0]).filter((name) => !units.includes(name))
  );
  if (missing.size === 0) return candidates;

  return (await fetchParticipants([...units, ...missing], schoolKey)).map(toCandidate);
}
