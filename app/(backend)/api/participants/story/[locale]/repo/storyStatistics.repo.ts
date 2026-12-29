import 'server-only';
import { supabaseClient } from '@/app/(backend)/core/db/supabaseClient';
import { ServerError } from '@/app/(backend)/lib/errors';
import { tables } from '@/app/types/dbSchema';
import { statisticCategories, type EntityType } from '@/app/types/statistics';
import type {
  StoryPeriodRow,
  StoryRankRow,
  StorySchoolRankRow,
  StorySchoolSizeRow,
  StoryStatisticRow,
} from '../types';

const RANK_COLUMNS = 'statistic_id, entity_key, entity_label, rank, value';

const STORY_CATEGORIES = [
  statisticCategories.totalParticipants,
  statisticCategories.namesDiversity,
  statisticCategories.surnamesDiversity,
  statisticCategories.topNames,
  statisticCategories.topSurnames,
  statisticCategories.topSchools,
  statisticCategories.commonNameBySchool,
  statisticCategories.commonSurnameBySchool,
  statisticCategories.nameInitialDistribution,
  statisticCategories.surnameInitialDistribution,
];

/** A response never brings more rows than this, and it does not say that it was cut. */
const PAGE_SIZE = 1000;

interface Page<Row> {
  data: Row[] | null;
  error: { message: string } | null;
}

/** Reads page after page until one is not full. The query needs an order without ties. */
async function readAll<Row>(
  what: string,
  readPage: (from: number, to: number) => PromiseLike<Page<Row>>
): Promise<Row[]> {
  const rows: Row[] = [];
  let page: Row[];

  do {
    const { data, error } = await readPage(rows.length, rows.length + PAGE_SIZE - 1);
    if (error) throw new ServerError(`Failed to fetch ${what}: ${error.message}`);

    page = data ?? [];
    rows.push(...page);
  } while (page.length === PAGE_SIZE);

  return rows;
}

/** The run published for each period: one per edition with data, plus the global one. */
export async function getStoryPeriods(): Promise<StoryPeriodRow[]> {
  const { data, error } = await supabaseClient
    .from(tables.statsPeriods)
    .select('published_run_id, kind, start_year')
    .eq('is_ready', true)
    .not('published_run_id', 'is', null)
    .returns<StoryPeriodRow[]>();

  if (error) throw new ServerError(`Failed to fetch the story periods: ${error.message}`);

  return data ?? [];
}

/** The statistics the story reads from the given runs, with their scalar values. */
export async function getStoryStatistics(runIds: string[]): Promise<StoryStatisticRow[]> {
  return readAll('the story statistics', (from, to) =>
    supabaseClient
      .from(tables.statistics)
      .select('id, run_id, category, statistic_values(metric_key, value_numeric)')
      .in('run_id', runIds)
      .in('category', STORY_CATEGORIES)
      .order('id')
      .range(from, to)
      .returns<StoryStatisticRow[]>()
  );
}

/** Positions of a name, or of the surnames of a person, in several general rankings at once. */
export async function getEntityRanks(
  statisticIds: string[],
  type: EntityType,
  entityKeys: string[]
): Promise<StoryRankRow[]> {
  const { data, error } = await supabaseClient
    .from(tables.statisticRanks)
    .select(RANK_COLUMNS)
    .eq('entity_type', type)
    .in('entity_key', entityKeys)
    .in('statistic_id', statisticIds)
    .returns<StoryRankRow[]>();

  if (error) throw new ServerError(`Failed to fetch the story ranks: ${error.message}`);

  return data ?? [];
}

/**
 * Positions of a name or a surname in the rankings of every school. A common
 * one takes a row per school and edition.
 */
export async function getEntitySchoolRanks(
  statisticIds: string[],
  type: EntityType,
  entityKey: string
): Promise<StorySchoolRankRow[]> {
  return readAll('the story ranks by school', (from, to) =>
    supabaseClient
      .from(tables.statisticRanks)
      .select(`${RANK_COLUMNS}, group_school_id`)
      .eq('entity_type', type)
      .eq('entity_key', entityKey)
      .in('statistic_id', statisticIds)
      .order('statistic_id')
      .order('group_school_id')
      .range(from, to)
      .returns<StorySchoolRankRow[]>()
  );
}

/** Participants of every school in several editions. */
export async function getSchoolSizes(statisticIds: string[]): Promise<StorySchoolSizeRow[]> {
  return readAll('the story school sizes', (from, to) =>
    supabaseClient
      .from(tables.statisticRanks)
      .select(
        'statistic_id, school_id, value, school:schools!statistic_ranks_school_id_fkey(canonical_name)'
      )
      .in('statistic_id', statisticIds)
      .order('statistic_id')
      .order('school_id')
      .range(from, to)
      .returns<StorySchoolSizeRow[]>()
  );
}

interface RanksAroundQuery {
  statisticId: string;
  rank: number;
  distance: number;
  /** Only for the rankings grouped by school. */
  schoolId?: string;
}

/** A stretch of a ranking: up to `distance` positions on each side of `rank`. */
export async function getRanksAround({
  statisticId,
  rank,
  distance,
  schoolId,
}: RanksAroundQuery): Promise<StoryRankRow[]> {
  const query = supabaseClient
    .from(tables.statisticRanks)
    .select(RANK_COLUMNS)
    .eq('statistic_id', statisticId)
    .gte('rank', rank - distance)
    .lte('rank', rank + distance)
    .order('rank', { ascending: true });

  const { data, error } = await (schoolId ? query.eq('group_school_id', schoolId) : query).returns<
    StoryRankRow[]
  >();

  if (error) throw new ServerError(`Failed to fetch the story ranking: ${error.message}`);

  return data ?? [];
}
