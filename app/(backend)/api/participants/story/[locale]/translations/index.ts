import 'server-only';
import { createTranslator } from 'next-intl';
import type { Locale } from '@/app/types/locale';
import en from './en';
import es from './es';
import eu from './eu';

export type StoryMessages = typeof es;

const messages: Record<Locale, StoryMessages> = { en, es, eu };

/**
 * `getTranslations` always follows the locale of the page, and an API route has none, so the
 * translator is created from the locale of the request.
 */
export const createStoryTranslator = (locale: Locale) =>
  createTranslator({
    // Spanish does not group four digits on its own: 9848 instead of 9.848
    formats: { number: { grouped: { useGrouping: 'always' } } },
    locale,
    messages: messages[locale],
  });

export type StoryTranslator = ReturnType<typeof createStoryTranslator>;
