import { cardArtTypes, cardIds } from '@/app/types/api/story.types';
import type { CardBuilder } from '../types';
import { formatNumber } from '../lib/format';
import { hasMeaningfulRank } from '../lib/rules';
import { getCardEditions, getEditionsNote, getMyYear, joinNotes } from './cardEditions';

/** Every time the name was heard, with the ones of the person among them. */
export const nameCard: CardBuilder = (context) => {
  const { person, nameTotal, nameSchools, locale, t } = context;
  const { name, years } = person;
  const { count, rank } = nameTotal;
  const { items, hasBefore, hasAfter } = getCardEditions(context);
  const schools = nameSchools.filter((school) => school.count > 0).length;

  return {
    id: cardIds.name,
    signature: { name: person.name, detail: null },
    headline:
      count > years.length
        ? t('card.soundedMine', { count, mine: years.length, name })
        : t('card.onlyMine', { count, name }),
    note: joinNotes(t('card.drumNote', { name }), getEditionsNote(context, items)),
    sticker: null,
    facts: [
      ...(hasMeaningfulRank(count)
        ? [{ label: t('card.position'), value: formatNumber(rank, locale) }]
        : []),
      { label: t('card.schoolsReached'), value: `${schools}/${nameSchools.length}` },
    ],
    art: {
      type: cardArtTypes.drum,
      name,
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
