import { cardArtTypes, cardIds } from '@/app/types/api/story.types';
import type { CardBuilder } from '../types';
import { formatNumber, formatYears } from '../lib/format';
import { hasMeaningfulRank } from '../lib/rules';
import { getEditionsAround, getEditionsNote, joinNotes } from './cardEditions';

/** The whole name, the school and the editions of the person among the rest. */
export const completeCard: CardBuilder = (context) => {
  const { person, nameTotal, surnames, locale, t } = context;
  const middleYear = person.years[Math.floor(person.years.length / 2)];
  const { items, hasBefore, hasAfter } = getEditionsAround(context, middleYear);
  const facts = [{ label: person.name, ...nameTotal }, ...surnames].flatMap(
    ({ label, count, rank }) =>
      rank !== null && hasMeaningfulRank(count)
        ? [{ label, value: formatNumber(rank, locale) }]
        : []
  );

  return {
    id: cardIds.complete,
    headline: `${person.school.canonicalName}, ${formatYears(person.years, locale)}`,
    note: joinNotes(getEditionsNote(context, items), facts.length > 0 ? t('card.positions') : null),
    sticker: null,
    facts,
    art: {
      type: cardArtTypes.poster,
      lines: [person.name, ...person.surnames.map(({ label }) => label)],
      hasBefore,
      hasAfter,
      points: items.map(({ count, isPartial, isMine, year }) => ({
        value: count,
        isPartial,
        mine: isMine ? String(year) : null,
      })),
    },
  };
};
