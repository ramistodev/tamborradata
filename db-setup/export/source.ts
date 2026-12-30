import { createClient } from '@supabase/supabase-js';

/** A response never brings more rows than this, and it does not say that it was cut. */
const PAGE_SIZE = 1000;

/** Rows as they come from the source database. */
export type Row = Record<string, unknown>;

type Filter = readonly [column: string, value: string | number | readonly string[]];

/**
 * Read-only access to the source database: it uses the anonymous key and only ever selects.
 * The client is not exported, so nothing else in this folder can write through it.
 */
export function openSource(url: string, anonKey: string) {
  const client = createClient(url, anonKey, { auth: { persistSession: false } });

  /** Every row of a table that passes the filters, page after page by `id`. */
  async function readAll<T extends Row>(
    table: string,
    columns: string,
    filters: readonly Filter[] = []
  ): Promise<T[]> {
    const rows: T[] = [];
    let page: T[];

    do {
      let query = client.from(table).select(columns).order('id').limit(PAGE_SIZE);
      for (const [column, value] of filters) {
        query = typeof value === 'object' ? query.in(column, value) : query.eq(column, value);
      }
      if (rows.length > 0) query = query.gt('id', rows[rows.length - 1].id as string);

      const { data, error } = await query;
      if (error) throw new Error(`Could not read ${table}: ${error.message}`);

      page = (data ?? []) as unknown as T[];
      rows.push(...page);
    } while (page.length === PAGE_SIZE);

    return rows;
  }

  return { readAll };
}

export type Source = ReturnType<typeof openSource>;
