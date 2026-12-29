import type { Person, SchoolPresence } from '../types';

/**
 * Below this many participations a position says little: with 5 there are about 23 tied names, only
 * told apart by alphabetical order, and with 15 fewer than 5.
 */
const MIN_COUNT_FOR_RANK = 15;

/** A school has far fewer names than the whole city, so its positions make sense with less. */
const MIN_COUNT_FOR_SCHOOL_RANK = 5;

/** With fewer editions, appearing in half of them can be a single time. */
const MIN_EDITIONS_TO_BE_REGULAR = 3;

export const hasMeaningfulRank = (count: number): boolean => count >= MIN_COUNT_FOR_RANK;

export const hasMeaningfulSchoolRank = (count: number): boolean =>
  count >= MIN_COUNT_FOR_SCHOOL_RANK;

/** Every time it appears is one of the person's: `count` is in every edition together. */
export const isOnlyMine = (count: number, { years }: Person): boolean => count === years.length;

/** Regular in a school: it appears in at least half of its editions, not just once in a while. */
export const isRegular = ({ editions, totalEditions }: SchoolPresence): boolean =>
  totalEditions >= MIN_EDITIONS_TO_BE_REGULAR && editions * 2 >= totalEditions;
