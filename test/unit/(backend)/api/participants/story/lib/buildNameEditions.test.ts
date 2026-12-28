import { describe, expect, it } from 'vitest';
import { buildNameEditions } from '@/app/(backend)/api/participants/story/[locale]/lib/buildNameEditions';
import type {
  Person,
  PublishedStatistics,
} from '@/app/(backend)/api/participants/story/[locale]/types';
import { statisticCategories } from '@/app/types/statistics';

const person = { nameKey: 'ane', years: [2010] } as Person;

const edition = (year: number, participants: number): PublishedStatistics => ({
  year,
  participants,
  resolvedNames: participants,
  distinctNames: 1,
  distinctSurnames: 1,
  statisticIds: new Map([[statisticCategories.topNames, `names-${year}`]]),
});

describe('buildNameEditions', () => {
  it('compares each edition with the ones around it, as the Tamborrada grows over the decades', () => {
    // From 1.000 to 10.900 participants in a century, with one edition missing schools
    const editions = Array.from({ length: 100 }, (_, index) =>
      edition(2008 + index, index === 40 ? 2000 : 1000 + index * 100)
    );
    const partial = buildNameEditions(editions, [], person).filter(({ isPartial }) => isPartial);

    expect(partial.map(({ year }) => year)).toEqual([2048]);
  });
});
