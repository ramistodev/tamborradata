import { cardArtTypes, cardIds } from '@/app/types/api/story.types';
import type { CardBuilder } from '../types';
import { fillYears } from '../lib/buildEvolution';
import { findPeak } from '../lib/findPeak';
import { formatNumber, toBasqueYear } from '../lib/format';
import { getCardEditions } from './cardEditions';
import { getEditionFacts, getEditionPositionFacts, getPositionFacts } from './cardFacts';
import { anonymousParts, buildSignature, getMyYearsHeadline } from './signature';

/** The person's editions on the line of the name. */
export const evolutionCard: CardBuilder = (context) => {
  const { person, focus, editions, nameTotal, nameSchools, locale, t } = context;
  const { name } = person;
  const peak = findPeak(editions);
  if (!peak) return null;

  const { items, hasBefore, hasAfter } = getCardEditions(context);
  const last = editions.filter(({ isMine }) => isMine).at(-1)!;
  // The statistics can be published without the person
  const headline =
    focus.count > 0
      ? t('card.weWere', {
          count: focus.count,
          name,
          year: String(focus.year),
          yearOf: toBasqueYear(focus.year),
        })
      : getMyYearsHeadline(context);

  return {
    id: cardIds.evolution,
    signature: buildSignature(context, anonymousParts.school),
    headline,
    sticker: null,
    facts: [
      ...getEditionPositionFacts(context, focus),
      { label: t('card.bestEdition', { name }), value: String(peak.year) },
      ...(last === focus
        ? [
            {
              label: t('card.editionsWith', { name }),
              value: `${editions.filter(({ count }) => count > 0).length}/${editions.length}`,
            },
            {
              label: t('card.schoolsReached'),
              value: `${nameSchools.filter(({ count }) => count > 0).length}/${nameSchools.length}`,
            },
          ]
        : getEditionFacts(context, last)),
      ...getPositionFacts(context, { label: name, ...nameTotal }),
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
