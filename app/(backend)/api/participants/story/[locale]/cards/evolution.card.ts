import { cardArtTypes, cardIds } from '@/app/types/api/story.types';
import type { CardBuilder } from '../types';
import { fillYears } from '../lib/buildEvolution';
import { findPeak } from '../lib/findPeak';
import { formatNumber, formatPercentage, toBasqueYear } from '../lib/format';
import { getEditionsAround, getEditionsNote, joinNotes } from './cardEditions';

/** The name through the editions, around the one it stood out the most in. */
export const evolutionCard: CardBuilder = (context) => {
  const { person, editions, locale, t } = context;
  const { name } = person;
  const peak = findPeak(editions);
  if (!peak || peak.rank === null) return null;

  const { items, hasBefore, hasAfter } = getEditionsAround(context, peak.year);

  return {
    id: cardIds.evolution,
    headline: t('card.peak', { name, year: String(peak.year), yearOf: toBasqueYear(peak.year) }),
    note: joinNotes(t('card.peakNote', { name }), getEditionsNote(context, items)),
    sticker: null,
    facts: [
      { label: t('card.thatYear', { name }), value: formatNumber(peak.count, locale) },
      { label: t('card.shareOfNames'), value: formatPercentage(peak.share, locale, 1) },
      { label: t('card.positionOf', { label: name }), value: formatNumber(peak.rank, locale) },
    ],
    art: {
      type: cardArtTypes.skyline,
      hasBefore,
      hasAfter,
      points: fillYears(items, items[0].year, items[items.length - 1].year).map(
        ({ year, edition }) => ({
          year,
          value: edition?.share ?? null,
          isPartial: edition?.isPartial ?? false,
          isPeak: year === peak.year,
        })
      ),
    },
  };
};
