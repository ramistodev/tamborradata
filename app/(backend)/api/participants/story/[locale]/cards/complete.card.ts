import { cardArtTypes, cardIds } from '@/app/types/api/story.types';
import type { CardBuilder } from '../types';
import { formatNumber, toBasqueYear } from '../lib/format';
import { getCardEditions, getMyYear } from './cardEditions';
import { getPositionFacts } from './cardFacts';
import { anonymousParts, buildSignature } from './signature';

/** The whole name and the editions of the person among the rest. */
export const completeCard: CardBuilder = (context) => {
  const { person, focus, nameTotal, surnames, locale, t } = context;
  const { items, hasBefore, hasAfter } = getCardEditions(context);
  const parts = [{ label: person.name, ...nameTotal }, ...surnames];

  return {
    id: cardIds.complete,
    signature: buildSignature(context, anonymousParts.surname),
    headline: t('card.iWasThere', {
      total: focus.participants,
      year: String(focus.year),
      yearOf: toBasqueYear(focus.year),
    }),
    sticker: null,
    facts: [
      ...parts.flatMap((part) => getPositionFacts(context, part)),
      ...parts.map(({ label, count }) => ({
        label: t('card.total', { name: label }),
        value: formatNumber(count, locale),
      })),
    ],
    art: {
      type: cardArtTypes.poster,
      lines: [person.name, ...person.surnames.map(({ label }) => label)],
      hasBefore,
      hasAfter,
      points: items.map((edition) => ({
        value: edition.count,
        isPartial: edition.isPartial,
        mine: getMyYear(edition),
      })),
    },
  };
};
