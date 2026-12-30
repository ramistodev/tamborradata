import { writeFile } from 'node:fs/promises';
import type { Row } from './source';

/** Empty means NULL in a Postgres CSV, so everything that has a value goes between quotes. */
function toCell(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);

  const text = Array.isArray(value)
    ? `{${value.map((item) => `"${String(item).replace(/["\\]/g, '\\$&')}"`).join(',')}}`
    : typeof value === 'object'
      ? JSON.stringify(value)
      : String(value);

  return `"${text.replaceAll('"', '""')}"`;
}

export async function writeCsv(
  directory: URL,
  table: string,
  columns: readonly string[],
  rows: readonly Row[]
): Promise<void> {
  const lines = rows.map((row) => columns.map((column) => toCell(row[column])).join(','));

  await writeFile(new URL(`${table}.csv`, directory), [columns.join(','), ...lines, ''].join('\n'));
  console.log(`  ${table}.csv: ${rows.length} rows`);
}
