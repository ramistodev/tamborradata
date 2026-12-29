import { cardArtTypes, cardIds } from '@/app/types/api/story.types';
import type { CardBuilder } from '../types';
import { findSchool } from '../lib/buildSchoolPresence';
import { formatNumber } from '../lib/format';
import { hasMeaningfulSchoolRank } from '../lib/rules';
import { getSchoolShareFacts } from './cardFacts';
import { anonymousParts, buildSignature } from './signature';

/** Everyone the school took to an edition of the person. */
export const schoolCard: CardBuilder = (context) => {
  const { person, editions, schoolEditions, nameSchools, locale, t } = context;
  const edition = schoolEditions.at(-1);
  const whole = editions.find(({ year }) => year === edition?.year);
  if (!edition || !whole) return null;

  const { name, school } = person;
  const { participants, sameName } = edition;
  const presence = findSchool(nameSchools, person.schoolId);
  // With a few of them, a position says little
  const isKnown = presence && presence.rank !== null && hasMeaningfulSchoolRank(presence.count);

  return {
    id: cardIds.school,
    signature: buildSignature(context, anonymousParts.school),
    headline: t('card.crowd', { count: sameName.count, name, school: school.canonicalName }),
    sticker: isKnown
      ? { label: t('card.position'), value: formatNumber(presence.rank!, locale) }
      : null,
    facts: [
      {
        label: t('card.mySchoolIn', { year: String(edition.year) }),
        value: formatNumber(participants, locale),
      },
      ...getSchoolShareFacts(context, whole, edition),
      ...(isKnown
        ? [
            { label: t('card.inMySchool', { name }), value: formatNumber(presence.count, locale) },
            {
              label: t('card.editionsInMySchool', { name }),
              value: `${presence.editions}/${presence.totalEditions}`,
            },
          ]
        : []),
    ],
    art: { type: cardArtTypes.crowd, total: participants, highlighted: sameName.count },
  };
};
