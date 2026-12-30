import { toKey } from './keys';
import { samplePeople } from './sampleParticipants';
import type { Row } from './source';

const MAX_RANKS = 100;
const MAX_RANKS_PER_SCHOOL = 10;
const MAX_SERIES_ENTITIES = 100;

/** The story reads up to this many positions on each side of the name of the person. */
const STORY_DISTANCE = 40;

const sampleKeys = {
  name: new Set(
    samplePeople.flatMap(({ spellings }) => spellings.map(({ names }) => toKey(names[0])))
  ),
  surname: new Set(
    samplePeople.flatMap(({ spellings }) =>
      spellings.flatMap(({ surnames }) => surnames.map(toKey))
    )
  ),
};

const isOfSample = ({ entity_type: type, entity_key: key }: Row): boolean =>
  (type === 'name' || type === 'surname') && sampleKeys[type].has(key as string);

interface Statistic {
  category: string;
  dataShape: string;
}

/**
 * The part of a statistic that goes to the sample data. Schools and scalar values are kept whole.
 * Rankings and series keep their top, plus everything the stories of the sample people read. The
 * values are never touched, so what is left is as real as the whole.
 */
export function cutStatistic(
  { category, dataShape }: Statistic,
  rows: Row[],
  sampleSchoolIds: ReadonlySet<string>
): Row[] {
  if (dataShape === 'series') return cutSeries(rows);
  if (dataShape !== 'ranks') return rows;

  return rows.some(({ group_school_id }) => group_school_id !== null)
    ? cutRanks(rows, MAX_RANKS_PER_SCHOOL, sampleSchoolIds)
    : cutRanks(rows, MAX_RANKS, category === 'topNames' || category === 'topSurnames');
}

/** `story` says where the positions around the sample people are needed too. */
function cutRanks(rows: Row[], maxRank: number, story: ReadonlySet<string> | boolean): Row[] {
  const isInStory = ({ group_school_id: schoolId }: Row) =>
    typeof story === 'boolean' ? story : story.has(schoolId as string);
  const positionOf = (row: Row, rank: number) => `${row.group_school_id}:${rank}`;
  const around = new Set<string>();

  for (const row of rows) {
    if (!isOfSample(row) || !isInStory(row)) continue;
    const rank = row.rank as number;
    for (let other = rank - STORY_DISTANCE; other <= rank + STORY_DISTANCE; other++) {
      around.add(positionOf(row, other));
    }
  }

  return rows.filter(
    (row) =>
      row.entity_type === 'school' ||
      (row.rank as number) <= maxRank ||
      isOfSample(row) ||
      around.has(positionOf(row, row.rank as number))
  );
}

function cutSeries(rows: Row[]): Row[] {
  const totals = new Map<string, number>();
  for (const { entity_key: key, value } of rows) {
    if (key !== null) totals.set(key as string, (totals.get(key as string) ?? 0) + Number(value));
  }

  const top = new Set(
    [...totals]
      .sort(([a, x], [b, y]) => y - x || (a < b ? -1 : 1))
      .slice(0, MAX_SERIES_ENTITIES)
      .map(([key]) => key)
  );

  return rows.filter(
    (row) => row.entity_key === null || top.has(row.entity_key as string) || isOfSample(row)
  );
}
