import type { Locale } from '../../../types/locale';
import type { StatisticCategories } from '../../../types/statistics';

export const queryKeys = {
  participants: (participant: string, schoolKey: string) =>
    ['participants', participant, schoolKey] as const,
  /** The texts come translated, so each locale has its own story. */
  story: (nameKey: string, schoolKey: string, locale: Locale) =>
    ['story', nameKey, schoolKey, locale] as const,
  category: (category: StatisticCategories, period: string, limit?: number) =>
    ['category', category, period, limit] as const,
};
