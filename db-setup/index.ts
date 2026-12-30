import { createReadStream, existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import postgres from 'postgres';

/** Every table of `schema.sql`, each one after the ones it points to. */
const TABLES = [
  'schools',
  'scraped_urls',
  'participants',
  'participant_name_resolutions',
  'stats_periods',
  'stats_period_slug_aliases',
  'statistics',
  'statistic_values',
  'statistic_ranks',
  'statistic_series',
  'statistic_summaries',
] as const;

const SCHEMA = new URL('./schema.sql', import.meta.url);
const csvOf = (table: string) => new URL(`./data/${table}.csv`, import.meta.url);

/** Same files as Next.js, the first one wins. */
const ENV_FILES = ['.env.local', '.env'];

const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]'];

/** Creates the schema the web needs in an empty database and fills it with the sample data. */
async function main() {
  const databaseUrl = readDatabaseUrl();
  const isLocal = LOCAL_HOSTS.includes(new URL(databaseUrl).hostname);
  const sql = postgres(databaseUrl, {
    max: 1,
    // The transaction pooler of Supabase does not support them
    prepare: false,
    ssl: isLocal ? false : 'require',
    onnotice: () => {},
  });

  try {
    await assertIsEmpty(sql);

    // All or nothing: if something fails, the database stays as it was
    await sql.begin(async (transaction) => {
      console.log('Creating the schema');
      await transaction.unsafe(await readFile(SCHEMA, 'utf8'));

      console.log('Loading the sample data');
      for (const table of TABLES) {
        await loadTable(transaction, table);
      }

      // The API of Supabase keeps the schema in memory
      await transaction`notify pgrst, 'reload schema'`;
    });
    await sql`analyze`;

    console.log('\nDone. Run `pnpm dev` and open http://localhost:3000');
  } finally {
    await sql.end();
  }
}

function readDatabaseUrl(): string {
  for (const file of ENV_FILES) {
    if (existsSync(file)) process.loadEnvFile(file);
  }

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error(
      'DATABASE_URL is missing. Copy the Session pooler one to your .env from https://supabase.com/dashboard/project/_?showConnect=true&method=session'
    );
  }
  if (!URL.canParse(databaseUrl)) {
    throw new Error(
      'DATABASE_URL is not a valid address. If the password has special characters, they have to be URL-encoded.'
    );
  }

  return databaseUrl;
}

/** Never touches a database that already has any of the tables, whatever it has inside. */
async function assertIsEmpty(sql: postgres.Sql): Promise<void> {
  const existing = await sql<{ table_name: string }[]>`
    select table_name
    from information_schema.tables
    where table_schema = 'public' and table_name in ${sql([...TABLES])}
    order by table_name
  `;

  if (existing.length > 0) {
    const names = existing.map(({ table_name }) => table_name).join(', ');
    throw new Error(
      `This database already has Tamborradata tables (${names}). Nothing was changed. Use an empty Supabase project.`
    );
  }
}

async function loadTable(sql: postgres.TransactionSql, table: string): Promise<void> {
  const file = csvOf(table);
  const columns = (await readFirstLine(file)).split(',');
  const copy = await sql`
    copy ${sql(`public.${table}`)} (${sql(columns)}) from stdin with (format csv, header true)
  `.writable();
  await pipeline(createReadStream(file), copy);

  const [{ count }] = await sql<{ count: number }[]>`
    select count(*)::int as count from ${sql(`public.${table}`)}
  `;
  console.log(`  ${table}: ${count} rows`);
}

/** The first line of a CSV says which columns it has. */
async function readFirstLine(file: URL): Promise<string> {
  const lines = createInterface({ input: createReadStream(fileURLToPath(file)) });
  for await (const line of lines) return line;

  throw new Error(`${fileURLToPath(file)} is empty`);
}

main().catch((error) => {
  console.error(`\n${error instanceof Error ? error.message : error}`);
  process.exitCode = 1;
});
