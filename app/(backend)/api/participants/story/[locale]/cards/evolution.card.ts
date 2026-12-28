import { cardArtTypes, cardIds } from '@/app/types/api/story.types';
import type { CardBuilder } from '../types';
import { fillYears } from '../lib/buildEvolution';
import { findPeak } from '../lib/findPeak';
import { formatNumber } from '../lib/format';
import { hasMeaningfulRank } from '../lib/rules';
import { getCardEditions, getEditionsNote, joinNotes } from './cardEditions';
import { getMyYearsHeadline } from './signature';

/** The person's editions on the line of the name. */
export const evolutionCard: CardBuilder = (context) => {
  const { person, editions, focus, locale, t } = context;
  const { name } = person;
  const peak = findPeak(editions);
  if (!peak) return null;

  const { items, hasBefore, hasAfter } = getCardEditions(context);
  const year = String(focus.year);

  return {
    id: cardIds.evolution,
    signature: { name: person.name, detail: null },
    headline: getMyYearsHeadline(context),
    note: joinNotes(t('card.peakNote', { name }), getEditionsNote(context, items)),
    sticker: null,
    facts: [
      { label: t('card.nameIn', { name, year }), value: formatNumber(focus.count, locale) },
      ...(focus.rank !== null && hasMeaningfulRank(focus.count)
        ? [
            {
              label: t('card.positionIn', { year }),
              value: formatNumber(focus.rank, locale),
            },
          ]
        : []),
      { label: t('card.bestEdition', { name }), value: String(peak.year) },
    ],
    art: {
      type: cardArtTypes.skyline,
      hasBefore,
      hasAfter,
      points: fillYears(items, items[0].year, items[items.length - 1].year).map(
        ({ year: pointYear, edition }) => ({
          year: pointYear,
          value: edition?.share ?? null,
          isPartial: edition?.isPartial ?? false,
          isMine: edition?.isMine ?? false,
        })
      ),
    },
  };
};
