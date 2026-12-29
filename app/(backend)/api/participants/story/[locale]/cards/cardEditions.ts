import type { NameEdition, StoryContext } from '../types';
import { takeWindow } from '../lib/takeWindow';

/** Editions that can be told apart in the drawing of a card. */
const CARD_EDITIONS = 16;

/** The ones around the person's. */
export const getCardEditions = ({ editions, person: { years } }: StoryContext) => {
  const middleYear = years[Math.floor(years.length / 2)];

  return takeWindow(
    editions,
    CARD_EDITIONS,
    editions.findIndex(({ year }) => year === middleYear)
  );
};

export const getMyYear = ({ isMine, year }: NameEdition): string | null =>
  isMine ? String(year) : null;
