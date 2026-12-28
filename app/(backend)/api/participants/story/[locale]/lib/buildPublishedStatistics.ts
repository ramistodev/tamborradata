import 'server-only';
import { ServerError } from '@/app/(backend)/lib/errors';
import { periodKind } from '@/app/types/period.types';
import { statisticCategories, type StatisticCategories } from '@/app/types/statistics';
import type { PublishedStatistics, StoryPeriodRow, StoryStatisticRow } from '../types';

const PARTICIPANT_COUNT = 'participant_count';
const OBSERVATION_COUNT = 'observation_count';
const DISTINCT_COUNT = 'distinct_count';

/** One entry per published period, the editions from the oldest to the latest. */
export function buildPublishedStatistics(
  periods: StoryPeriodRow[],
  statistics: StoryStatisticRow[]
): PublishedStatistics[] {
  return periods
    .map(({ published_run_id: runId, kind, start_year }) => {
      const ofRun = statistics.filter(({ run_id }) => run_id === runId);

      return {
        year: kind === periodKind.year ? start_year : null,
        participants: getValue(ofRun, statisticCategories.totalParticipants, PARTICIPANT_COUNT),
        resolvedNames: getValue(ofRun, statisticCategories.namesDiversity, OBSERVATION_COUNT),
        distinctNames: getValue(ofRun, statisticCategories.namesDiversity, DISTINCT_COUNT),
        distinctSurnames: getValue(ofRun, statisticCategories.surnamesDiversity, DISTINCT_COUNT),
        statisticIds: new Map(ofRun.map(({ id, category }) => [category, id])),
      };
    })
    .sort((a, b) => (a.year ?? 0) - (b.year ?? 0));
}

export function getStatisticId(
  { statisticIds, year }: PublishedStatistics,
  category: StatisticCategories
): string {
  const id = statisticIds.get(category);
  if (!id) throw new ServerError(`The '${category}' statistic of ${year ?? 'global'} is missing`);

  return id;
}

function getValue(
  statistics: StoryStatisticRow[],
  category: StatisticCategories,
  metricKey: string
): number {
  const value = statistics
    .find((statistic) => statistic.category === category)
    ?.statistic_values.find(({ metric_key }) => metric_key === metricKey)?.value_numeric;

  if (!value) throw new ServerError(`The '${metricKey}' value of '${category}' is missing`);

  return value;
}
