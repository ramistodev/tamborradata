import { cardArtTypes, cardIds, type DuelSide } from '@/app/types/api/story.types';
import type { CardBuilder, StoryContext, SurnameTotal } from '../types';
import { formatNumber, toBasqueYear } from '../lib/format';
import { hasMeaningfulRank } from '../lib/rules';
import { getCardEditions, getEditionsNote, getMyYear, joinNotes } from './cardEditions';

/** Both surnames, with the person between them. */
export const surnamesCard: CardBuilder = (context) => {
  const { person, surnames, t } = context;
  if (surnames.length === 0) return null;

  const { items, hasBefore, hasAfter } = getCardEditions(context);
  const hasPoints = surnames.some(({ count }) => hasMeaningfulRank(count));
  const [first, second] = person.surnames.map(({ label }) => label);

  return {
    id: cardIds.surnames,
    signature: null,
    headline: second
      ? t('card.iAmBoth', { name: person.name, first, second })
      : t('card.iAm', { name: person.name, surname: first }),
    note: hasPoints ? joinNotes(t('card.barsNote'), getEditionsNote(context, items)) : null,
    sticker: null,
    facts: [],
    art: {
      type: cardArtTypes.duel,
      hasBefore,
      hasAfter,
      sides: surnames.map((surname) => buildSide(surname, context)),
    },
  };
};

function buildSide(surname: SurnameTotal, context: StoryContext): DuelSide {
  const { label, count, rank, editionCounts } = surname;
  const { editions, locale, t } = context;

  if (rank === null || !hasMeaningfulRank(count)) {
    return { label, detail: t('card.times', { count }), best: null, count, points: null };
  }

  const bestCount = Math.max(...editionCounts);
  const { year } = editions[editionCounts.indexOf(bestCount)];
  const isTied = editionCounts.filter((value) => value === bestCount).length > 1;
  const { items, start } = getCardEditions(context);

  return {
    label,
    detail: t('card.timesAndRank', { count, rank: formatNumber(rank, locale) }),
    best: isTied
      ? t('card.most', { count: bestCount })
      : t('card.best', { year: String(year), yearOf: toBasqueYear(year), count: bestCount }),
    count,
    points: items.map((edition, index) => ({
      value: editionCounts[start + index],
      isPartial: edition.isPartial,
      mine: getMyYear(edition),
    })),
  };
}
