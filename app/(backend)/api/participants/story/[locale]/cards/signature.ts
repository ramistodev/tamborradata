import type { CardSignature } from '@/app/types/api/story.types';
import type { StoryContext } from '../types';
import { formatYears } from '../lib/format';

/** With more, only how many there are fits in a headline. */
const MAX_HEADLINE_YEARS = 3;
/** With more, only how many there are fits in the line of the signature. */
const MAX_SIGNATURE_YEARS = 8;
const SEPARATOR = ' · ';

export const anonymousParts = {
  school: 'school',
  surname: 'surname',
} as const;

type AnonymousPart = (typeof anonymousParts)[keyof typeof anonymousParts];

/**
 * The whole name, the school and the years. On an anonymous card, the name and only one thing more,
 * the one the card is about: with both, anyone could look for the person.
 */
export function buildSignature(
  { person, isAnonymous, t }: StoryContext,
  anonymousPart: AnonymousPart
): CardSignature {
  const { name, surnames, school, years } = person;
  const fullName = [name, ...surnames.map(({ label }) => label)].join(' ');
  const getAnonymousParts = () =>
    anonymousPart === anonymousParts.school ? [name, school.canonicalName] : [fullName];

  return {
    parts: isAnonymous ? getAnonymousParts() : [fullName, school.canonicalName],
    years:
      years.length > MAX_SIGNATURE_YEARS
        ? t('card.editions', { count: years.length })
        : years.join(SEPARATOR),
  };
}

/** "Salí en 2018 y 2019", or in how many editions when there are too many years. */
export function getMyYearsHeadline({ person: { years }, locale, t }: StoryContext): string {
  if (years.length <= MAX_HEADLINE_YEARS) {
    return t('card.myYears', { count: years.length, years: formatYears(years, locale) });
  }

  return t('card.myEditions', {
    count: years.length,
    first: String(years[0]),
    last: String(years[years.length - 1]),
  });
}
