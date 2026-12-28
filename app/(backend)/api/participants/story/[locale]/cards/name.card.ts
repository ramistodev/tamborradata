import { cardArtTypes, cardIds } from '@/app/types/api/story.types';
import type { CardBuilder } from '../types';
import { findPeak } from '../lib/findPeak';
import { formatNumber } from '../lib/format';
import { hasMeaningfulRank } from '../lib/rules';
import { getEditionsNote, getLatestEditions, joinNotes } from './cardEditions';

export const nameCard: CardBuilder = (context) => {
  const { person, nameTotal, nameSchools, editions, locale, t } = context;
  const { name } = person;
  const { count, rank } = nameTotal;
  const { items, hasBefore, hasAfter } = getLatestEditions(context);
  // The editions of a rare name are the ones of the person, so all its sticks are alike
  const isRare = !hasMeaningfulRank(count);
  // The same edition the evolution of the name talks about
  const peak = findPeak(editions);
  const schools = nameSchools.filter((school) => school.count > 0).length;

  return {
    id: cardIds.name,
    headline: t('card.sounded', { count, label: name }),
    note: isRare
      ? null
      : joinNotes(t('card.drumNote', { label: name }), getEditionsNote(context, items)),
    sticker: isRare ? null : { label: t('card.position'), value: formatNumber(rank, locale) },
    facts: isRare
      ? []
      : [
          ...(peak ? [{ label: t('card.bestEdition', { name }), value: String(peak.year) }] : []),
          { label: t('card.schoolsReached'), value: `${schools}/${nameSchools.length}` },
        ],
    art: {
      type: cardArtTypes.drum,
      name,
      hasBefore,
      hasAfter,
      points: items.map((edition) => ({
        value: isRare ? 1 : edition.count,
        isPartial: edition.isPartial,
        mine: null,
      })),
    },
  };
};
