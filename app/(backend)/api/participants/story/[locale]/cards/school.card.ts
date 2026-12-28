import { cardArtTypes, cardIds } from '@/app/types/api/story.types';
import type { CardBuilder } from '../types';
import { findSchool } from '../lib/buildSchoolPresence';
import { formatNumber } from '../lib/format';
import { hasMeaningfulSchoolRank } from '../lib/rules';

/** Everyone the school took to an edition of the person. */
export const schoolCard: CardBuilder = (context) => {
  const { person, schoolEditions, nameSchools, locale, t } = context;
  const edition = schoolEditions.at(-1);
  if (!edition) return null;

  const { name, school } = person;
  const { participants, sameName } = edition;
  const presence = findSchool(nameSchools, person.schoolId);
  // With a few of them, a position says little
  const isKnown = presence && presence.rank !== null && hasMeaningfulSchoolRank(presence.count);

  return {
    id: cardIds.school,
    signature: { name: person.name, detail: null },
    headline: t('card.crowd', { count: sameName.count, name, school: school.canonicalName }),
    note: t('card.crowdNote', { total: participants }),
    sticker: isKnown
      ? { label: t('card.position'), value: formatNumber(presence.rank!, locale) }
      : null,
    facts: isKnown
      ? [
          { label: t('card.total', { name }), value: formatNumber(presence.count, locale) },
          {
            label: t('card.editionsWith', { name }),
            value: `${presence.editions}/${presence.totalEditions}`,
          },
        ]
      : [],
    art: { type: cardArtTypes.crowd, total: participants, highlighted: sameName.count },
  };
};
