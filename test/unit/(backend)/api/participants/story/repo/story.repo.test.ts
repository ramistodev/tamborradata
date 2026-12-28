import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getStoryParticipations } from '@/app/(backend)/api/participants/story/[locale]/repo/storyParticipant.repo';
import {
  getEntityRanks,
  getEntitySchoolRanks,
  getRanksAround,
  getSchoolSizes,
  getStoryPeriods,
  getStoryStatistics,
} from '@/app/(backend)/api/participants/story/[locale]/repo/storyStatistics.repo';
import { ServerError } from '@/app/(backend)/lib/errors';
import { tables } from '@/app/types/dbSchema';
import { entityType } from '@/app/types/statistics';
import { supabase } from '@/test/helpers/supabaseClientMock';
import { fail, ok } from '@/test/helpers/supabaseMock';

vi.mock('@/app/(backend)/core/db/supabaseClient', async () =>
  (await import('@/test/helpers/supabaseClientMock')).supabaseClientModule()
);

const queries = [
  {
    name: 'getStoryParticipations',
    table: tables.participants,
    run: () => getStoryParticipations({ nameKey: 'ane', schoolKey: 'school' }),
    filters: [
      ['name_key', 'ane'],
      ['school.school_key', 'school'],
      ['resolution.status', 'resolved'],
    ],
  },
  {
    name: 'getStoryPeriods',
    table: tables.statsPeriods,
    run: getStoryPeriods,
    filters: [['is_ready', true]],
  },
  {
    name: 'getStoryStatistics',
    table: tables.statistics,
    run: () => getStoryStatistics(['run']),
    filters: [],
  },
  {
    name: 'getEntityRanks',
    table: tables.statisticRanks,
    run: () => getEntityRanks(['a'], entityType.name, ['ane']),
    filters: [['entity_type', 'name']],
  },
  {
    name: 'getEntitySchoolRanks',
    table: tables.statisticRanks,
    run: () => getEntitySchoolRanks(['a'], entityType.name, 'ane'),
    filters: [
      ['entity_type', 'name'],
      ['entity_key', 'ane'],
    ],
  },
  {
    name: 'getSchoolSizes',
    table: tables.statisticRanks,
    run: () => getSchoolSizes(['a']),
    filters: [],
  },
  {
    name: 'getRanksAround',
    table: tables.statisticRanks,
    run: () => getRanksAround({ statisticId: 'a', rank: 30, distance: 20 }),
    filters: [['statistic_id', 'a']],
  },
];

beforeEach(() => supabase.reset());

describe.each(queries)('$name', ({ table, run, filters }) => {
  it('returns the filtered rows', async () => {
    supabase.queueFrom(table, ok([{ id: 1 }]));

    expect(await run()).toEqual([{ id: 1 }]);
    expect(supabase.argsOf(supabase.lastQuery(), 'eq')).toEqual(filters);
  });

  it('returns an empty list without data and throws on error', async () => {
    supabase.queueFrom(table, ok(null), fail('boom'));

    expect(await run()).toEqual([]);
    await expect(run()).rejects.toThrow(ServerError);
  });
});

it('goes on reading until a page is not full', async () => {
  const page = Array.from({ length: 1000 }, (_, id) => ({ id }));
  supabase.queueFrom(tables.statisticRanks, ok(page), ok([{ id: 1000 }]));

  expect(await getSchoolSizes(['a'])).toHaveLength(1001);
  expect(
    supabase.queriesFor(tables.statisticRanks).map((query) => supabase.argsOf(query, 'range'))
  ).toEqual([[[0, 999]], [[1000, 1999]]]);
});

it('reads the ranking of a single school when it is given', async () => {
  supabase.queueFrom(tables.statisticRanks, ok([]));
  await getRanksAround({ statisticId: 'a', rank: 30, distance: 20, schoolId: 'id' });

  expect(supabase.argsOf(supabase.lastQuery(), 'eq')).toEqual([
    ['statistic_id', 'a'],
    ['group_school_id', 'id'],
  ]);
});
