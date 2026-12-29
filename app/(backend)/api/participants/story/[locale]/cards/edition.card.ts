import { cardArtTypes, cardIds } from '@/app/types/api/story.types';
import type { CardBuilder } from '../types';
import { formatNumber, toBasqueYear } from '../lib/format';
import { getEditionFacts, getSchoolShareFacts } from './cardFacts';
import { anonymousParts, buildSignature } from './signature';

/** One of the person's editions: the school among everyone, and who shared the name in it. */
export const editionCard: CardBuilder = (context) => {
  const { person, focus, editions, schoolEditions, isAnonymous, locale, t } = context;
  const { name, school } = person;
  const { year, count, participants } = focus;
  const mine = schoolEditions.find((edition) => edition.year === year);
  // The statistics were published without the person
  if (!mine || count === 0) return null;

  const yearLabel = String(year);
  // It is about the school, so the surname would be too much
  const surnames = isAnonymous ? [] : context.surnames;
  const index = editions.findIndex((edition) => edition.year === year);

  return {
    id: cardIds.edition,
    signature: buildSignature(context, anonymousParts.school),
    headline: t('card.mySchoolEdition', {
      total: mine.participants,
      count: mine.sameName.count,
      name,
      school: school.canonicalName,
      year: yearLabel,
      yearOf: toBasqueYear(year),
    }),
    sticker: null,
    facts: [
      ...getEditionFacts(context, focus),
      ...surnames
        .map(({ label, editionCounts }) => ({ label, count: editionCounts[index] }))
        .filter((surname) => surname.count > 0)
        .map((surname) => ({
          label: t('card.nameIn', { name: surname.label, year: yearLabel }),
          value: formatNumber(surname.count, locale),
        })),
      ...getSchoolShareFacts(context, focus, mine),
    ],
    art: {
      type: cardArtTypes.year,
      year,
      total: participants,
      school: mine.participants,
      highlighted: mine.sameName.count,
    },
  };
};
