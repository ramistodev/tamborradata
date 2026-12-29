import { describe, expect, it } from 'vitest';
import { linkRecord } from '@/app/(backend)/api/participants/lib/linkRecord';
import { toCandidate } from '@/app/(backend)/api/participants/lib/toCandidate';
import { makeParticipantRow } from '@/test/fixtures/dbRows';

/** `names` and `surnames` separated by spaces. */
const write = (names: string, surnames: string, ...years: number[]) =>
  years.map((year) =>
    toCandidate(
      makeParticipantRow({
        year,
        name: `${names} ${surnames}`,
        name_key: `${names} ${surnames}`,
        resolution: { name_keys: names.split(' '), surname_keys: surnames.split(' ') },
      })
    )
  );

const KEY = 'julen ramos arruti';
const mine = write('julen', 'ramos arruti', 2018, 2019);

describe('linkRecord', () => {
  it('has only its own editions when nobody else looks like it', () => {
    expect(linkRecord(KEY, [...mine, ...write('ane', 'ramos arruti', 2020)])).toEqual({
      nameKeys: [KEY],
      years: [2018, 2019],
      possible: null,
    });
    expect(linkRecord('someone else', mine)).toBeNull();
  });

  it('joins the same surnames with one given name more, from any of both', () => {
    const other = write('julen ander', 'ramos arruti', 2016);
    const otherKey = 'julen ander ramos arruti';

    expect(linkRecord(KEY, [...mine, ...other])).toMatchObject({
      nameKeys: [KEY, otherKey],
      years: [2016, 2018, 2019],
    });
    expect(linkRecord(otherKey, [...mine, ...other])).toMatchObject({
      nameKeys: [otherKey, KEY],
      years: [2016, 2018, 2019],
    });
  });

  it.each([
    ['are in the same year', write('julen ander', 'ramos arruti', 2019)],
    ['are too many years apart', write('julen ander', 'ramos arruti', 2031)],
    ['do not share the first given name', write('ander julen', 'ramos arruti', 2020)],
    [
      'are several',
      [
        ...write('julen ander', 'ramos arruti', 2020),
        ...write('julen mikel', 'ramos arruti', 2022),
      ],
    ],
  ])('does not join the ones that %s', (_, others) => {
    expect(linkRecord(KEY, [...mine, ...others])?.years).toEqual([2018, 2019]);
  });

  it('only offers the editions without the second surname', () => {
    const candidates = [...mine, ...write('julen', 'ramos', 2022, 2023)];

    expect(linkRecord(KEY, candidates)).toEqual({
      nameKeys: [KEY],
      years: [2018, 2019],
      possible: { name: 'julen ramos', nameKey: 'julen ramos', years: [2022, 2023] },
    });
    // Whoever looks for the short name does not say which second surname is theirs
    expect(linkRecord('julen ramos', candidates)?.possible).toBeNull();
  });

  it('offers them too when their only other owner is the same person', () => {
    const link = linkRecord(KEY, [
      ...mine,
      ...write('julen ander', 'ramos arruti', 2016),
      ...write('julen', 'ramos', 2022),
    ]);

    expect(link).toMatchObject({ years: [2016, 2018, 2019], possible: { years: [2022] } });
  });

  it.each([
    [
      'could be of someone else',
      [...write('julen', 'ramos', 2022), ...write('julen', 'ramos lasa', 2020)],
    ],
    ['are in the same year', write('julen', 'ramos', 2019)],
    ['are too many years apart', write('julen', 'ramos', 2031)],
    ['have the second surname as the first one', write('julen', 'arruti', 2022)],
  ])('does not offer the ones that %s', (_, others) => {
    expect(linkRecord(KEY, [...mine, ...others])?.possible).toBeNull();
  });
});
