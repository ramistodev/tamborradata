import { cardArtTypes, cardIds } from '@/app/types/api/story.types';
import type { CardBuilder } from '../types';
import { findSchool } from '../lib/buildSchoolPresence';
import { formatNumber } from '../lib/format';
import { hasMeaningfulSchoolRank } from '../lib/rules';

/** One edition of the person with the school, without saying which one. */
export const schoolCard: CardBuilder = ({ person, schoolEditions, nameSchools, locale, t }) => {
  const edition = schoolEditions.at(-1);
  if (!edition) return null;

  const { name, school } = person;
  const { participants, sameName } = edition;
  const presence = findSchool(nameSchools, person.schoolId);
  // With a few of them, the figures would be the ones of the person
  const isKnown = presence && presence.rank !== null && hasMeaningfulSchoolRank(presence.count);

  return {
    id: cardIds.school,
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
