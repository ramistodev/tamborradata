import { toKey, toUuid } from './keys';
import { samplePeople } from './sampleParticipants';
import type { Row, Source } from './source';

export interface SchoolRow extends Row {
  id: string;
  canonical_name: string;
  school_key: string;
}

/** The rows of the invented people: where they were published, their editions and their names. */
export function buildParticipants(schools: readonly SchoolRow[]) {
  const urls = new Map<string, Row>();
  const participants: Row[] = [];
  const resolutions: Row[] = [];

  for (const { schoolKey, spellings } of samplePeople) {
    const school = schools.find(({ school_key }) => school_key === schoolKey);
    if (!school) throw new Error(`The school '${schoolKey}' does not exist`);

    for (const { names, surnames, years } of spellings) {
      const name = [...names, ...surnames].join(' ');

      for (const year of years) {
        const url = `https://example.com/tamborrada-infantil/${year}/${schoolKey.replaceAll(' ', '-')}`;
        const id = toUuid(`participant:${year}:${schoolKey}:${toKey(name)}`);

        urls.set(url, { id: toUuid(url), url, year });
        participants.push({
          id,
          name,
          year,
          url_id: toUuid(url),
          name_key: toKey(name),
          school_id: school.id,
        });
        resolutions.push({
          participant_id: id,
          names,
          name_keys: names.map(toKey),
          primary_name: names[0],
          primary_name_key: toKey(names[0]),
          surnames,
          surname_keys: surnames.map(toKey),
          status: 'resolved',
        });
      }
    }
  }

  return { urls: [...urls.values()], participants, resolutions };
}

/** Fails when a sample person has the first given name and the first surname of someone real. */
export async function assertNobodyIsReal(source: Source): Promise<void> {
  for (const { search, spellings } of samplePeople) {
    const [name, surname] = [spellings[0].names[0], spellings[0].surnames[0]].map(toKey);
    const real = await source.readAll<Row & { participant_name_resolutions: Row }>(
      'participants',
      'id, participant_name_resolutions!inner(name_keys, surname_keys)',
      [['participant_name_resolutions.primary_name_key', name]]
    );

    const isTaken = real.some(
      ({ participant_name_resolutions: { surname_keys } }) =>
        (surname_keys as string[] | null)?.[0] === surname
    );
    if (isTaken) throw new Error(`Somebody real is called like the sample person '${search}'`);
  }
}
