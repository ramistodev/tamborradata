import type { Locale } from '@/app/types/locale';

export const formatNumber = (value: number, locale: Locale): string =>
  // Spanish does not group four digits on its own: 9848 instead of 9.848
  new Intl.NumberFormat(locale, { useGrouping: 'always' }).format(value);

/** `value` is already a percentage: 25.8 is formatted as "25,8 %". */
export function formatPercentage(value: number, locale: Locale, decimals: number): string {
  return new Intl.NumberFormat(locale, {
    style: 'percent',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value / 100);
}

/** "2018", "2018 y 2019", "2017, 2018 y 2019". */
export function formatYears(years: number[], locale: Locale): string {
  return formatList(years.map(String), locale);
}

export const formatList = (items: string[], locale: Locale): string =>
  new Intl.ListFormat(locale, { type: 'conjunction' }).format(items);

/**
 * A year with the Basque suffix of "of": numbers read with a final consonant take "-eko" (2025eko)
 * and the rest "-ko" (2018ko). Numbers go in twenties, so the last two digits decide.
 */
export function toBasqueYear(year: number): string {
  const unit = (year % 100) % 20;
  const endsInConsonant = unit === 1 || unit === 5 || unit === 10 || unit === 15;

  return `${year}${endsInConsonant ? 'eko' : 'ko'}`;
}
