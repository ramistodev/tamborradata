import { calculateGlobal } from './calculateGlobal';
import { checkGlobal } from './checkGlobal';
import { openSource } from './source';

/** Proves that the calculation in memory gives exactly what the pipeline published. */
async function main() {
  const source = openSource(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!);
  const periods = await source.readAll<{
    id: string;
    kind: string;
    start_year: number;
    published_run_id: string;
  }>('stats_periods', 'id, kind, start_year, published_run_id');
  const years = periods
    .filter(({ kind }) => kind === 'year')
    .map(({ start_year }) => start_year)
    .sort((a, b) => a - b);
  const global = periods.find(({ kind }) => kind === 'global')!;

  const calculated = await calculateGlobal(source, process.env.PIPELINE_PATH!, years);
  const differences = await checkGlobal(source, calculated, global.published_run_id);
  const rows = calculated.reduce((total, statistic) => total + statistic.rows.length, 0);

  console.log(`${calculated.length} statistics and ${rows} rows calculated`);
  console.log(differences.length === 0 ? 'Identical to the published global' : differences);
  process.exitCode = differences.length === 0 ? 0 : 1;
}

void main();
