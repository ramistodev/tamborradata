import { assertNobodyIsReal, buildParticipants, type SchoolRow } from './buildParticipants';
import { calculateGlobal } from './calculateGlobal';
import { cutStatistic } from './cutStatistic';
import { buildGlobalSummaries } from './globalSummaries';
import { toUuid } from './keys';
import { samplePeople } from './sampleParticipants';
import { openSource, type Row } from './source';
import { writeCsv } from './writeCsv';

const FIRST_YEAR = 2016;
const LAST_YEAR = 2026;

/** Statistics read at the same time. */
const MAX_READERS = 8;

const DATA = new URL('../data/', import.meta.url);

const HEADER_COLUMNS = [
  'id',
  'run_id',
  'category',
  'data_shape',
  'renderer_key',
  'family',
  'schema_version',
] as const;

const CHILD_COLUMNS = {
  statistic_values: [
    'statistic_id',
    'metric_key',
    'value_numeric',
    'value_text',
    'value_boolean',
    'entity_type',
    'school_id',
    'entity_key',
    'entity_label',
  ],
  statistic_ranks: [
    'statistic_id',
    'group_school_id',
    'entity_type',
    'school_id',
    'entity_key',
    'entity_label',
    'rank',
    'value',
  ],
  statistic_series: [
    'statistic_id',
    'entity_type',
    'school_id',
    'entity_key',
    'entity_label',
    'metric_key',
    'dimension_key',
    'dimension_order',
    'value',
  ],
} as const;

const PERIOD_COLUMNS = [
  'id',
  'kind',
  'internal_key',
  'public_slug',
  'start_year',
  'end_year',
  'is_ready',
  'published_run_id',
  'last_published_at',
  'created_at',
] as const;

type ChildTable = keyof typeof CHILD_COLUMNS;

interface PeriodRow extends Row {
  id: string;
  kind: string;
  public_slug: string;
  start_year: number;
  published_run_id: string;
}

interface HeaderRow extends Row {
  id: string;
  category: string;
  data_shape: 'values' | 'ranks' | 'series';
}

const tableOf = (shape: HeaderRow['data_shape']): ChildTable => `statistic_${shape}`;

/** Writes the CSV files of `db-setup/data` again. It only reads from the source database. */
async function main() {
  const { SUPABASE_URL, SUPABASE_ANON_KEY, PIPELINE_PATH } = process.env;
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !PIPELINE_PATH) {
    throw new Error('SUPABASE_URL, SUPABASE_ANON_KEY and PIPELINE_PATH are required');
  }

  const source = openSource(SUPABASE_URL, SUPABASE_ANON_KEY);
  const [allSchools, allPeriods] = await Promise.all([
    source.readAll<SchoolRow>('schools', 'id, canonical_name, school_key'),
    source.readAll<PeriodRow>('stats_periods', PERIOD_COLUMNS.join(', ')),
    assertNobodyIsReal(source),
  ]);

  const editions = allPeriods
    .filter(
      ({ kind, start_year }) =>
        kind === 'year' && start_year >= FIRST_YEAR && start_year <= LAST_YEAR
    )
    .sort((a, b) => a.start_year - b.start_year);
  const publishedGlobal = allPeriods.find(({ kind }) => kind === 'global');
  if (editions.length === 0 || !publishedGlobal) throw new Error('The periods are not published');

  const slug = `${FIRST_YEAR}-${LAST_YEAR}`;
  const global: PeriodRow = {
    ...publishedGlobal,
    public_slug: slug,
    start_year: FIRST_YEAR,
    end_year: LAST_YEAR,
    published_run_id: toUuid(`run:${slug}`),
  };

  console.log(`Calculating the global period ${slug}`);
  const calculated = await calculateGlobal(
    source,
    PIPELINE_PATH,
    editions.map(({ start_year }) => start_year)
  );

  const sampleSchoolIds = new Set(
    allSchools
      .filter(({ school_key }) => samplePeople.some(({ schoolKey }) => schoolKey === school_key))
      .map(({ id }) => id)
  );
  const children: Record<ChildTable, Row[]> = {
    statistic_values: [],
    statistic_ranks: [],
    statistic_series: [],
  };

  const editionHeaders = await source.readAll<HeaderRow>('statistics', HEADER_COLUMNS.join(', '), [
    ['run_id', editions.map(({ published_run_id }) => published_run_id)],
  ]);
  const editionRows = await mapWithLimit(editionHeaders, MAX_READERS, (header) => {
    const table = tableOf(header.data_shape);
    return source.readAll(table, `id, ${CHILD_COLUMNS[table].join(', ')}`, [
      ['statistic_id', header.id],
    ]);
  });
  for (const [index, { category, data_shape }] of editionHeaders.entries()) {
    children[tableOf(data_shape)].push(
      ...cutStatistic({ category, dataShape: data_shape }, editionRows[index], sampleSchoolIds)
    );
  }

  const globalHeaders = calculated.map(({ category, dataShape, rendererKey, family, rows }) => {
    const id = toUuid(`statistic:${slug}:${category}`);
    children[tableOf(dataShape)].push(
      ...cutStatistic({ category, dataShape }, rows, sampleSchoolIds).map((row) => ({
        ...row,
        statistic_id: id,
      }))
    );

    return {
      id,
      run_id: global.published_run_id,
      category,
      data_shape: dataShape,
      renderer_key: rendererKey,
      family,
      schema_version: 1,
    };
  });

  const editionSummaries = await source.readAll(
    'statistic_summaries',
    'id, run_id, section, locale, template',
    [
      ['run_id', editions.map(({ published_run_id }) => published_run_id)],
      ['status', 'published'],
    ]
  );
  const globalSummaries = buildGlobalSummaries(calculated).map((summary) => ({
    ...summary,
    id: toUuid(`summary:${slug}:${summary.section}:${summary.locale}`),
    run_id: global.published_run_id,
  }));
  const { urls, participants, resolutions } = buildParticipants(allSchools);

  console.log('Writing the CSV files');
  await writeCsv(DATA, 'schools', ['id', 'canonical_name', 'school_key'], allSchools);
  await writeCsv(DATA, 'scraped_urls', ['id', 'url', 'year'], urls);
  await writeCsv(
    DATA,
    'participants',
    ['id', 'name', 'year', 'url_id', 'name_key', 'school_id'],
    participants
  );
  await writeCsv(
    DATA,
    'participant_name_resolutions',
    [
      'participant_id',
      'names',
      'name_keys',
      'primary_name',
      'primary_name_key',
      'surnames',
      'surname_keys',
      'status',
    ],
    resolutions
  );
  await writeCsv(DATA, 'stats_periods', PERIOD_COLUMNS, [...editions, global]);
  await writeCsv(
    DATA,
    'stats_period_slug_aliases',
    ['stats_period_id', 'slug'],
    [
      // The links to the real global period keep working: they are redirected to this one
      { stats_period_id: global.id, slug: publishedGlobal.public_slug },
    ]
  );
  await writeCsv(DATA, 'statistics', HEADER_COLUMNS, [...editionHeaders, ...globalHeaders]);
  for (const table of Object.keys(children) as ChildTable[]) {
    await writeCsv(DATA, table, CHILD_COLUMNS[table], children[table]);
  }
  await writeCsv(
    DATA,
    'statistic_summaries',
    ['id', 'run_id', 'section', 'locale', 'status', 'template'],
    [...editionSummaries, ...globalSummaries].map((summary) => ({
      ...summary,
      status: 'published',
    }))
  );
}

async function mapWithLimit<Item, Result>(
  items: readonly Item[],
  limit: number,
  run: (item: Item) => Promise<Result>
): Promise<Result[]> {
  const results: Result[] = [];
  let next = 0;

  const work = async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await run(items[index]);
    }
  };
  await Promise.all(Array.from({ length: limit }, work));

  return results;
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
