import type { CardFact } from '@/app/types/api/story.types';
import type { NameEdition, SchoolEdition, StoryContext } from '../types';
import { formatNumber, formatPercentage } from '../lib/format';
import { hasMeaningfulRank } from '../lib/rules';

const SHARE_DECIMALS = 1;

/** How many had the name in an edition, and its position when it says something. */
export function getEditionFacts(context: StoryContext, edition: NameEdition): CardFact[] {
  const { person, locale, t } = context;
  const { year, count } = edition;

  return [
    {
      label: t('card.nameIn', { name: person.name, year: String(year) }),
      value: formatNumber(count, locale),
    },
    ...getEditionPositionFacts(context, edition),
  ];
}

export function getEditionPositionFacts(
  { locale, t }: StoryContext,
  { year, count, rank }: NameEdition
): CardFact[] {
  return rank !== null && hasMeaningfulRank(count)
    ? [{ label: t('card.positionIn', { year: String(year) }), value: formatNumber(rank, locale) }]
    : [];
}

/** The position in every edition together, when it says something. */
export function getPositionFacts(
  { locale, t }: StoryContext,
  { label: name, count, rank }: { label: string; count: number; rank: number | null }
): CardFact[] {
  return rank !== null && hasMeaningfulRank(count)
    ? [{ label: t('card.positionOf', { name }), value: formatNumber(rank, locale) }]
    : [];
}

/** Everyone in the edition and the part of them from the person's school. */
export function getSchoolShareFacts(
  { locale, t }: StoryContext,
  { year, participants, isPartial }: NameEdition,
  mine: SchoolEdition
): CardFact[] {
  return [
    {
      label: t('card.participants', { year: String(year) }),
      value: formatNumber(participants, locale),
    },
    // With schools missing, the part of each one looks bigger than it was
    ...(isPartial
      ? []
      : [
          {
            label: t('card.fromMySchool'),
            value: formatPercentage(
              (mine.participants / participants) * 100,
              locale,
              SHARE_DECIMALS
            ),
          },
        ]),
  ];
}
