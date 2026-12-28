import { cardArtTypes, cardIds } from '@/app/types/api/story.types';
import type { CardBuilder } from '../types';
import { formatNumber, toBasqueYear } from '../lib/format';
import { hasMeaningfulRank } from '../lib/rules';

/** One of the person's editions, with everyone who took part in it. It does not say the school. */
export const editionCard: CardBuilder = ({ person, focus, locale, t }) => {
  const { name } = person;
  const { year, count, participants, rank } = focus;
  // The statistics were published without the person
  if (count === 0) return null;

  const hasRank = rank !== null && hasMeaningfulRank(count);

  return {
    id: cardIds.edition,
    headline: t('card.edition', { count, name, year: String(year), yearOf: toBasqueYear(year) }),
    note: t('card.editionNote'),
    sticker: null,
    facts: [
      { label: t('card.participants'), value: formatNumber(participants, locale) },
      // How many people for each one with the name
      {
        label: t('card.oneIn', { name }),
        value: `1/${formatNumber(Math.round(participants / count), locale)}`,
      },
      ...(hasRank
        ? [{ label: t('card.positionOf', { label: name }), value: formatNumber(rank, locale) }]
        : []),
    ],
    art: { type: cardArtTypes.year, year, total: participants, highlighted: count },
  };
};
