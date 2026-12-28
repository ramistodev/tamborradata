import type { NameEdition, StoryContext } from '../types';
import { takeWindow } from '../lib/takeWindow';

/** Editions that can be told apart in the drawing of a card. */
const CARD_EDITIONS = 16;

export const getEditionsAround = ({ editions }: StoryContext, year: number) =>
  takeWindow(
    editions,
    CARD_EDITIONS,
    editions.findIndex((edition) => edition.year === year)
  );

/** The latest ones, which do not depend on the person, so they give nothing away. */
export const getLatestEditions = ({ editions }: StoryContext) =>
  takeWindow(editions, CARD_EDITIONS, editions.length);

/** Says how many editions there are when the drawing only has a part of them. */
export const getEditionsNote = (
  { editions, t }: StoryContext,
  shown: NameEdition[]
): string | null =>
  shown.length < editions.length
    ? t('editions.shown', { shown: shown.length, total: editions.length })
    : null;

export const joinNotes = (...notes: (string | null)[]): string | null =>
  notes.filter((note) => note !== null).join(' ') || null;
