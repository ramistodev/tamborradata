import { cardArtTypes, cardIds } from '@/app/types/api/story.types';
import type { CardBuilder } from '../types';
import { formatNumber, toBasqueYear } from '../lib/format';
import { hasMeaningfulRank } from '../lib/rules';
import { buildFullSignature } from './signature';

/** One of the person's editions: the school among everyone, and who shared the name in it. */
export const editionCard: CardBuilder = (context) => {
  const { person, focus, schoolEditions, locale, t } = context;
  const { name, school } = person;
  const { year, count, participants, rank } = focus;
  const mine = schoolEditions.find((edition) => edition.year === year);
  // The statistics were published without the person
  if (!mine || count === 0) return null;

  const yearLabel = String(year);

  return {
    id: cardIds.edition,
    signature: buildFullSignature(context),
    headline: t('card.mySchoolEdition', {
      total: mine.participants,
      count: mine.sameName.count,
      name,
      school: school.canonicalName,
      year: yearLabel,
      yearOf: toBasqueYear(year),
    }),
    note: t('card.editionNote', { name }),
    sticker: null,
    facts: [
      { label: t('card.participants'), value: formatNumber(participants, locale) },
      {
        label: t('card.nameIn', { name, year: yearLabel }),
        value: formatNumber(count, locale),
      },
      ...(rank !== null && hasMeaningfulRank(count)
        ? [
            {
              label: t('card.positionIn', { year: yearLabel }),
              value: formatNumber(rank, locale),
            },
          ]
        : []),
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
