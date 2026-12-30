import { isDeepStrictEqual } from 'node:util';
import type { CalculatedStatistic } from './calculateGlobal';
import type { Row, Source } from './source';

const SHAPES = {
  values: {
    table: 'statistic_values',
    columns:
      'metric_key, value_numeric, value_text, value_boolean, entity_type, school_id, entity_key, entity_label',
  },
  ranks: {
    table: 'statistic_ranks',
    columns: 'group_school_id, entity_type, school_id, entity_key, entity_label, rank, value',
  },
  series: {
    table: 'statistic_series',
    columns:
      'entity_type, school_id, entity_key, entity_label, metric_key, dimension_key, dimension_order, value',
  },
} as const;

/** Compares every row of a calculated global period with the one the pipeline published. */
export async function checkGlobal(
  source: Source,
  calculated: readonly CalculatedStatistic[],
  publishedRunId: string
): Promise<string[]> {
  const published = await source.readAll<{ id: string; category: string }>(
    'statistics',
    'id, category',
    [['run_id', publishedRunId]]
  );
  const differences: string[] = [];

  for (const { category } of published) {
    if (!calculated.some((statistic) => statistic.category === category)) {
      differences.push(`${category}: not calculated`);
    }
  }

  for (const { category, dataShape, rows } of calculated) {
    const statistic = published.find((other) => other.category === category);
    if (!statistic) {
      differences.push(`${category}: not published`);
      continue;
    }

    const { table, columns } = SHAPES[dataShape];
    const expected = await source.readAll(table, `id, ${columns}`, [
      ['statistic_id', statistic.id],
    ]);
    const normalize = (all: readonly Row[]) =>
      all
        .map((row) => JSON.stringify(columns.split(', ').map((column) => row[column] ?? null)))
        .sort();

    const mine = normalize(rows);
    const theirs = normalize(expected);
    if (isDeepStrictEqual(mine, theirs)) continue;

    const known = new Set(theirs);
    const example = mine.find((row) => !known.has(row));
    differences.push(
      `${category}: ${rows.length} rows, ${expected.length} published, for example ${example}`
    );
  }

  return differences;
}
