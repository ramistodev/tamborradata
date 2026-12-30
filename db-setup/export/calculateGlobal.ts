import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Row, Source } from './source';

const PAGE_SIZE = 500;

const PARTICIPANT_COLUMNS =
  'id, year, school_id, participant_name_resolutions!left(status, name_keys, names, primary_name_key, surname_keys, surnames)';

interface Resolution {
  status: string;
  name_keys: string[] | null;
  names: string[] | null;
  primary_name_key: string | null;
  surname_keys: string[] | null;
  surnames: string[] | null;
}

interface ParticipantRow extends Row {
  id: string;
  year: number;
  school_id: string;
  participant_name_resolutions: Resolution | Resolution[] | null;
}

export interface CalculatedStatistic {
  category: string;
  dataShape: 'values' | 'ranks' | 'series';
  rendererKey: string;
  family: string;
  rows: Row[];
}

/**
 * Calculates the global period for the given editions with the calculators of the pipeline, all in
 * memory. It loads only its pure modules, never the ones that know the database.
 */
export async function calculateGlobal(
  source: Source,
  pipelinePath: string,
  years: readonly number[]
): Promise<CalculatedStatistic[]> {
  const load = (path: string) =>
    import(pathToFileURL(resolve(pipelinePath, 'src', path)).href) as Promise<any>;
  const { selectFamilies, supportsPeriod } = await load(
    'pipeline/statistics/stats/calculators/index.ts'
  );
  const { commitEdition, createEditionPresence, createPeriodHistory, ingestEditionPage } =
    await load('pipeline/statistics/stats/history/index.ts');
  const { statisticHeader } = await load('pipeline/statistics/stats/calculators/utils/header.ts');
  const { toTitleCase } = await load(
    'pipeline/statistics/stats/calculators/utils/displayFormat.ts'
  );
  const { roundToDisplayPrecision } = await load('utils/numberFormat.ts');

  const kind = 'global';
  const startYear = years[0];
  const endYear = years[years.length - 1];
  const history = createPeriodHistory(startYear);
  const pending = selectFamilies(kind).map((family: any) => ({
    family,
    aggregate: family.createAggregate(),
  }));

  const editions = await Promise.all(
    years.map((year) =>
      source.readAll<ParticipantRow>('participants', PARTICIPANT_COLUMNS, [['year', year]])
    )
  );

  for (const [index, year] of years.entries()) {
    const participants = editions[index].map(toStatisticsParticipant);
    const presence = createEditionPresence(year);

    for (let from = 0; from < participants.length; from += PAGE_SIZE) {
      const page = participants.slice(from, from + PAGE_SIZE);
      ingestEditionPage(presence, page);
      for (const { family, aggregate } of pending) family.ingest(aggregate, page);
    }

    commitEdition(history, presence);
    console.log(`  ${year}: ${participants.length} participants`);
  }

  const context = {
    runId: 'local',
    periodId: 'local',
    scope: { kind, startYear, endYear },
    startYear,
    endYear,
  };
  const round = (value: unknown) =>
    typeof value === 'number' ? roundToDisplayPrecision(value) : value;
  const statistics: CalculatedStatistic[] = [];

  for (const { family, aggregate } of pending) {
    for (const category of family.categories) {
      if (!supportsPeriod(category, kind)) continue;

      const result = family.calculate(category, aggregate, history, context);
      if (!result) continue;

      const header = statisticHeader(context.runId, result, kind);
      statistics.push({
        category,
        dataShape: header.data_shape,
        rendererKey: header.renderer_key,
        family: header.family,
        // The same finish the pipeline gives to the rows right before it saves them
        rows: result.childInputs.map((row: Row) =>
          header.data_shape === 'values'
            ? { ...row, value_numeric: round(row.value_numeric) }
            : {
                ...row,
                value: round(row.value),
                entity_label:
                  row.entity_label === null ? null : toTitleCase(row.entity_label as string),
              }
        ),
      });
    }
  }

  return statistics;
}

function toStatisticsParticipant(row: ParticipantRow) {
  const embedded = row.participant_name_resolutions;
  const resolution = Array.isArray(embedded) ? (embedded[0] ?? null) : embedded;

  return {
    id: row.id,
    year: row.year,
    schoolId: row.school_id,
    nameResolutionStatus: resolution?.status ?? null,
    nameKeys: resolution?.name_keys ?? [],
    names: resolution?.names ?? [],
    primaryNameKey: resolution?.primary_name_key ?? null,
    surnameKeys: resolution?.surname_keys ?? [],
    surnames: resolution?.surnames ?? [],
  };
}
