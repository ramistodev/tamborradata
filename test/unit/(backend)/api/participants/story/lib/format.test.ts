import { expect, it } from 'vitest';
import { toBasqueYear } from '@/app/(backend)/api/participants/story/[locale]/lib/format';

it.each([
  [2008, '2008ko'],
  [2010, '2010eko'],
  [2011, '2011ko'],
  [2015, '2015eko'],
  [2018, '2018ko'],
  [2020, '2020ko'],
  [2021, '2021eko'],
  [2025, '2025eko'],
  [2026, '2026ko'],
])('declines %i in Basque', (year, expected) => {
  expect(toBasqueYear(year)).toBe(expected);
});
