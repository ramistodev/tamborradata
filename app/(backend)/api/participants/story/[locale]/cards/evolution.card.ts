import { cardArtTypes, cardIds } from '@/app/types/api/story.types';
import type { CardBuilder } from '../types';
import { fillYears } from '../lib/buildEvolution';
import { findPeak } from '../lib/findPeak';
import { formatNumber } from '../lib/format';
import { getCardEditions } from './cardEditions';
import { getEditionFacts, getPositionFacts } from './cardFacts';
import { getMyYearsHeadline } from './signature';

/** The person's editions on the line of the name. */
export const evolutionCard: CardBuilder = (context) => {
  const { person, editions, nameTotal, locale, t } = context;
  const { name } = person;
  const peak = findPeak(editions);
  if (!peak) return null;

  const { items, hasBefore, hasAfter } = getCardEditions(context);
  const mine = editions.filter(({ isMine }) => isMine);
  const first = mine[0];
  const last = mine[mine.length - 1];

  return {
    id: cardIds.evolution,
    signature: { name: person.name, detail: null },
    headline: getMyYearsHeadline(context),
    sticker: null,
    facts: [
      ...getEditionFacts(context, first),
      { label: t('card.bestEdition', { name }), value: String(peak.year) },
      ...(last === first
        ? [
            {
              label: t('card.editionsWith', { name }),
              value: `${editions.filter(({ count }) => count > 0).length}/${editions.length}`,
            },
            ...getPositionFacts(context, { label: name, ...nameTotal }),
          ]
        : getEditionFacts(context, last)),
      { label: t('card.total', { name }), value: formatNumber(nameTotal.count, locale) },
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
