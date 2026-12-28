import { cardArtTypes, cardIds, type DuelSide } from '@/app/types/api/story.types';
import type { CardBuilder, StoryContext, SurnameTotal } from '../types';
import { formatNumber, toBasqueYear } from '../lib/format';
import { hasMeaningfulRank } from '../lib/rules';
import { getEditionsNote, getLatestEditions } from './cardEditions';

export const surnamesCard: CardBuilder = (context) => {
  const { surnames, t } = context;
  if (surnames.length === 0) return null;

  const [first, second] = surnames;
  const difference = second ? first.count - second.count : 0;
  const { items, hasBefore, hasAfter } = getLatestEditions(context);
  const hasPoints = surnames.some(({ count }) => hasMeaningfulRank(count));

  function getHeadline() {
    if (!second) return t('card.sounded', { count: first.count, label: first.label });
    if (difference === 0) return t('card.tie', { first: first.label, second: second.label });
    return t('card.more', { difference, winner: first.label, loser: second.label });
  }

  return {
    id: cardIds.surnames,
    headline: getHeadline(),
    note: hasPoints ? getEditionsNote(context, items) : null,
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

  // The editions of a rare surname would be the ones of the person
  if (rank === null || !hasMeaningfulRank(count)) {
    return { label, detail: t('card.times', { count }), best: null, count, points: null };
  }

  const bestCount = Math.max(...editionCounts);
  const { year } = editions[editionCounts.indexOf(bestCount)];
  const isTied = editionCounts.filter((value) => value === bestCount).length > 1;
  const { items, start } = getLatestEditions(context);

  return {
    label,
    detail: t('card.timesAndRank', { count, rank: formatNumber(rank, locale) }),
    best: isTied
      ? t('card.most', { count: bestCount })
      : t('card.best', { year: String(year), yearOf: toBasqueYear(year), count: bestCount }),
    count,
    points: items.map(({ isPartial }, index) => ({
      value: editionCounts[start + index],
      isPartial,
      mine: null,
    })),
  };
}
