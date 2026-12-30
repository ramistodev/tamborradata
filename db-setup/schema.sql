-- Schema of the sample database that `pnpm db-setup` creates.
-- It only has what the web reads. The tables, columns, functions and triggers that the private
-- pipeline needs to scrape, resolve names and calculate statistics are left out on purpose.

-- ============================================================================
-- Tables
-- ============================================================================

create table public.schools (
  id uuid primary key,
  canonical_name text not null,
  school_key text not null unique
);

create table public.scraped_urls (
  id uuid primary key,
  url text not null unique,
  year integer
);

create table public.participants (
  id uuid primary key,
  name text not null,
  name_key text not null,
  year integer not null,
  url_id uuid not null references public.scraped_urls (id),
  school_id uuid not null references public.schools (id),
  unique (year, name_key, school_id)
);

-- How the name of each participant splits into given names and surnames
create table public.participant_name_resolutions (
  participant_id uuid primary key references public.participants (id) on delete cascade,
  names text[],
  name_keys text[],
  primary_name text,
  primary_name_key text,
  surnames text[],
  surname_keys text[],
  status text not null
    check (status in ('resolved', 'ambiguous', 'failed', 'evidence_applied'))
);

-- One row per edition plus the global one. `published_run_id` says which statistics are published
create table public.stats_periods (
  id uuid primary key,
  kind text not null check (kind in ('year', 'global', 'range')),
  internal_key text not null unique,
  public_slug text not null unique,
  start_year integer,
  end_year integer,
  is_ready boolean not null default false,
  published_run_id uuid,
  last_published_at timestamptz,
  created_at timestamptz not null default now(),
  check (start_year <= end_year)
);

-- Old slugs of a period, to redirect them to the current one
create table public.stats_period_slug_aliases (
  id uuid primary key default gen_random_uuid(),
  stats_period_id uuid not null references public.stats_periods (id) on delete cascade,
  slug text not null unique
);

-- Header of each statistic. Its data is in the table of its shape: values, ranks or series
create table public.statistics (
  id uuid primary key,
  run_id uuid not null,
  category text not null,
  data_shape text not null check (data_shape in ('values', 'ranks', 'series')),
  renderer_key text not null,
  family text not null,
  schema_version integer not null default 1,
  unique (run_id, category)
);

create table public.statistic_values (
  id uuid primary key default gen_random_uuid(),
  statistic_id uuid not null references public.statistics (id) on delete cascade,
  metric_key text not null,
  value_numeric numeric,
  value_text text,
  value_boolean boolean,
  entity_type text,
  school_id uuid references public.schools (id),
  entity_key text,
  entity_label text,
  check (num_nonnulls(value_numeric, value_text, value_boolean) = 1),
  unique nulls not distinct (statistic_id, metric_key, school_id, entity_key)
);

-- The web joins `schools` by the name of the `school_id` key, so both keys keep their real name
create table public.statistic_ranks (
  id uuid primary key default gen_random_uuid(),
  statistic_id uuid not null references public.statistics (id) on delete cascade,
  group_school_id uuid
    constraint statistic_ranks_group_school_id_fkey references public.schools (id),
  entity_type text not null check (entity_type in ('school', 'name', 'surname')),
  school_id uuid
    constraint statistic_ranks_school_id_fkey references public.schools (id),
  entity_key text,
  entity_label text,
  rank integer not null check (rank > 0),
  value numeric not null,
  unique nulls not distinct (statistic_id, group_school_id, rank)
);

create table public.statistic_series (
  id uuid primary key default gen_random_uuid(),
  statistic_id uuid not null references public.statistics (id) on delete cascade,
  entity_type text check (entity_type in ('school', 'name', 'surname')),
  school_id uuid references public.schools (id),
  entity_key text,
  entity_label text,
  metric_key text not null default 'value',
  dimension_key text not null,
  dimension_order integer,
  value numeric,
  unique nulls not distinct (statistic_id, school_id, entity_key, metric_key, dimension_key)
);

create table public.statistic_summaries (
  id uuid primary key,
  run_id uuid not null,
  section text not null,
  locale text not null,
  status text not null
    check (status in ('pending', 'completed', 'published', 'archived', 'failed')),
  template text,
  unique (run_id, section, locale)
);

-- ============================================================================
-- Indexes
-- ============================================================================

create index idx_participants_name_key on public.participants (name_key);
create index idx_participants_school_id on public.participants (school_id);
create index idx_stats_periods_published_run_id on public.stats_periods (published_run_id);
create index idx_statistic_ranks_entity on public.statistic_ranks (entity_type, entity_key);
create index idx_statistic_ranks_statistic_rank on public.statistic_ranks (statistic_id, rank);
create index idx_statistic_series_statistic_dim
  on public.statistic_series (statistic_id, dimension_order, dimension_key);

-- ============================================================================
-- Functions
-- ============================================================================

-- True when the statistics of a run are the published ones of a period. The policies use it
create function public.stats_run_is_published(p_run_id uuid)
returns boolean
language sql
stable
set search_path to 'public'
as $function$
  select exists (
    select 1
    from public.stats_periods sp
    where sp.published_run_id = p_run_id
      and sp.is_ready = true
  );
$function$;

-- The latest periods of the main entities of a series, for the preview of a statistic
create function public.get_top_statistic_series(p_statistic_id uuid, p_limit integer, p_periods integer default null, p_school_limit integer default null)
returns setof public.statistic_series
language sql
stable
set search_path to 'public'
as $function$
  WITH recent_periods AS (
    SELECT DISTINCT dimension_order
    FROM public.statistic_series
    WHERE statistic_id = p_statistic_id
      AND dimension_order IS NOT NULL
    ORDER BY dimension_order DESC
    LIMIT p_periods
  ),
  is_school_keyed AS (
    SELECT EXISTS (
      SELECT 1
      FROM public.statistic_series
      WHERE statistic_id = p_statistic_id
        AND entity_type = 'school'
        AND school_id IS NOT NULL
    ) AS value
  ),
  -- Participants per school are stored in schoolsEvolution of the same run; when this run has none
  -- (or p_statistic_id is that very statistic) the series ranks its own schools.
  size_statistic AS (
    SELECT COALESCE(
      (
        SELECT sz.id
        FROM public.statistics st
        JOIN public.statistics sz
          ON sz.run_id = st.run_id AND sz.category = 'schoolsEvolution'
        WHERE st.id = p_statistic_id
          AND EXISTS (
            SELECT 1 FROM public.statistic_series ss
            WHERE ss.statistic_id = sz.id AND ss.school_id IS NOT NULL
          )
        LIMIT 1
      ),
      p_statistic_id
    ) AS id
  ),
  top_schools AS (
    SELECT s.school_id
    FROM public.statistic_series s
    WHERE s.statistic_id = (SELECT id FROM size_statistic)
      AND s.school_id IS NOT NULL
      AND s.value IS NOT NULL
      AND (p_periods IS NULL OR s.dimension_order IN (SELECT dimension_order FROM recent_periods))
    GROUP BY s.school_id
    ORDER BY count(DISTINCT s.dimension_order) DESC, sum(s.value) DESC, s.school_id
    LIMIT COALESCE(p_school_limit, p_limit)
  ),
  top_entities AS (
    SELECT entity_key
    FROM public.statistic_series
    WHERE statistic_id = p_statistic_id
      AND entity_key IS NOT NULL
      AND (p_periods IS NULL OR dimension_order IN (SELECT dimension_order FROM recent_periods))
    GROUP BY entity_key
    ORDER BY sum(value) DESC NULLS LAST, entity_key
    LIMIT p_limit
  )
  SELECT s.*
  FROM public.statistic_series s
  WHERE s.statistic_id = p_statistic_id
    AND (p_periods IS NULL OR s.dimension_order IN (SELECT dimension_order FROM recent_periods))
    AND CASE
      WHEN (SELECT value FROM is_school_keyed) THEN s.school_id IN (SELECT school_id FROM top_schools)
      ELSE (s.entity_key IS NULL OR s.entity_key IN (SELECT entity_key FROM top_entities))
    END
  ORDER BY s.entity_key, s.dimension_order, s.dimension_key, s.id;
$function$;

-- A page of entities of a series, each one with all its points
create function public.get_statistic_series_entity_page(p_statistic_id uuid, p_limit integer, p_after_entity_key text default null)
returns setof public.statistic_series
language sql
stable
set search_path to 'public'
as $function$
  WITH page_entities AS (
    SELECT DISTINCT entity_key
    FROM public.statistic_series
    WHERE statistic_id = p_statistic_id
      AND entity_key IS NOT NULL
      AND (p_after_entity_key IS NULL OR entity_key > p_after_entity_key)
    ORDER BY entity_key
    LIMIT p_limit
  )
  SELECT s.*
  FROM public.statistic_series s
  JOIN page_entities e ON e.entity_key = s.entity_key
  WHERE s.statistic_id = p_statistic_id
  ORDER BY s.entity_key, s.dimension_order, s.dimension_key, s.id;
$function$;

-- ============================================================================
-- Row level security: the web reads with the anonymous key and nobody writes
-- ============================================================================

alter table public.schools enable row level security;
alter table public.scraped_urls enable row level security;
alter table public.participants enable row level security;
alter table public.participant_name_resolutions enable row level security;
alter table public.stats_periods enable row level security;
alter table public.stats_period_slug_aliases enable row level security;
alter table public.statistics enable row level security;
alter table public.statistic_values enable row level security;
alter table public.statistic_ranks enable row level security;
alter table public.statistic_series enable row level security;
alter table public.statistic_summaries enable row level security;

create policy "Anon read access on schools" on public.schools
  for select to anon using (true);
create policy "Anon read access on scraped_urls (url only)" on public.scraped_urls
  for select to anon using (true);
create policy "Anon read access on participants" on public.participants
  for select to anon using (true);
create policy "Anon read access on participant_name_resolutions"
  on public.participant_name_resolutions
  for select to anon using (true);
create policy "Anon read access on stats_period_slug_aliases" on public.stats_period_slug_aliases
  for select to anon using (true);
create policy "Read access on published stats_periods" on public.stats_periods
  for select to anon using (is_ready and published_run_id is not null);
create policy "Read access on published statistics" on public.statistics
  for select to anon using (public.stats_run_is_published(run_id));
create policy "Read access on published statistic_values" on public.statistic_values
  for select to anon using (exists (
    select 1 from public.statistics st
    where st.id = statistic_id and public.stats_run_is_published(st.run_id)
  ));
create policy "Read access on published statistic_ranks" on public.statistic_ranks
  for select to anon using (exists (
    select 1 from public.statistics st
    where st.id = statistic_id and public.stats_run_is_published(st.run_id)
  ));
create policy "Read access on published statistic_series" on public.statistic_series
  for select to anon using (exists (
    select 1 from public.statistics st
    where st.id = statistic_id and public.stats_run_is_published(st.run_id)
  ));
create policy "Read access on published statistic_summaries" on public.statistic_summaries
  for select to anon using (
    status = 'published' and public.stats_run_is_published(run_id)
  );

-- ============================================================================
-- Privileges: Supabase grants everything on new objects, so it is taken back first
-- ============================================================================

revoke all on
  public.schools,
  public.scraped_urls,
  public.participants,
  public.participant_name_resolutions,
  public.stats_periods,
  public.stats_period_slug_aliases,
  public.statistics,
  public.statistic_values,
  public.statistic_ranks,
  public.statistic_series,
  public.statistic_summaries
from anon, authenticated;

grant select on
  public.schools,
  public.participants,
  public.participant_name_resolutions,
  public.stats_periods,
  public.stats_period_slug_aliases,
  public.statistics,
  public.statistic_values,
  public.statistic_ranks,
  public.statistic_series,
  public.statistic_summaries
to anon;
grant select (id, url) on public.scraped_urls to anon;

grant execute on function public.stats_run_is_published(uuid) to anon;
grant execute on function public.get_top_statistic_series(uuid, integer, integer, integer) to anon;
grant execute on function public.get_statistic_series_entity_page(uuid, integer, text) to anon;
