import type { CardSignature } from '@/app/types/api/story.types';
import type { StoryContext } from '../types';
import { formatYears } from '../lib/format';

/** With more, only how many there are fits in a line. */
const MAX_YEARS = 3;

/** Everything about the person: the whole name, the school and the years. */
export function buildFullSignature({ person, locale, t }: StoryContext): CardSignature {
  const { name, surnames, school, years } = person;
  const when =
    years.length > MAX_YEARS
      ? t('card.editions', { count: years.length })
      : formatYears(years, locale);

  return {
    name: [name, ...surnames.map(({ label }) => label)].join(' '),
    detail: `${school.canonicalName}, ${when}`,
  };
}

/** "Salí en 2018 y 2019", or in how many editions when there are too many years. */
export function getMyYearsHeadline({ person: { years }, locale, t }: StoryContext): string {
  if (years.length <= MAX_YEARS) {
    return t('card.myYears', { count: years.length, years: formatYears(years, locale) });
  }

  return t('card.myEditions', {
    count: years.length,
    first: String(years[0]),
    last: String(years[years.length - 1]),
  });
}
