import { cardArtTypes, cardIds } from '@/app/types/api/story.types';
import type { CardBuilder } from '../types';
import { formatNumber } from '../lib/format';
import { findSchool } from '../lib/buildSchoolPresence';
import { getCardEditions, getMyYear } from './cardEditions';
import { getPositionFacts } from './cardFacts';
import { anonymousParts, buildSignature } from './signature';

/** Every time the name was heard, with the ones of the person among them. */
export const nameCard: CardBuilder = (context) => {
  const { person, editions, nameTotal, nameSchools, distinctNames, locale, t } = context;
  const { name, years } = person;
  const { count } = nameTotal;
  const { items, hasBefore, hasAfter } = getCardEditions(context);
  const schools = nameSchools.filter((school) => school.count > 0).length;

  const mine = findSchool(nameSchools, person.schoolId);

  return {
    id: cardIds.name,
    signature: buildSignature(context, anonymousParts.school),
    headline:
      count > years.length
        ? t('card.soundedMine', { count, mine: years.length, name })
        : t('card.onlyMine', { count, name }),
    sticker: null,
    facts: [
      ...getPositionFacts(context, { label: name, ...nameTotal }),
      { label: t('card.schoolsReached'), value: `${schools}/${nameSchools.length}` },
      {
        label: t('card.editionsWith', { name }),
        value: `${editions.filter((edition) => edition.count > 0).length}/${editions.length}`,
      },
      ...(mine && mine.count > 0
        ? [{ label: t('card.inMySchool', { name }), value: formatNumber(mine.count, locale) }]
        : []),
      { label: t('card.distinctNames'), value: formatNumber(distinctNames, locale) },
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
