import 'server-only';
import { ValidationError } from '@/app/(backend)/lib/errors';
import { isLocale } from '@/app/(backend)/lib/locale';
import { MAX_PARTICIPANT_LENGTH } from '@/app/types/api/participants.types';
import type { StoryParams } from '../types';

function checkKey(value: unknown, field: string): string {
  const key = typeof value === 'string' ? value.trim() : '';

  if (!key || key.length > MAX_PARTICIPANT_LENGTH) {
    throw new ValidationError(
      `The '${field}' parameter must be a string of 1 to ${MAX_PARTICIPANT_LENGTH} characters`
    );
  }

  return key;
}

/** A page opened before this existed does not send it. */
function checkIncludePossible(value: unknown): boolean {
  if (value !== undefined && typeof value !== 'boolean') {
    throw new ValidationError("The 'includePossible' parameter must be a boolean");
  }

  return value ?? false;
}

export function checkStoryParams(locale: string, body: unknown): StoryParams {
  if (!isLocale(locale)) {
    throw new ValidationError("The 'locale' parameter must be one of: es, eu, en");
  }

  if (typeof body !== 'object' || body === null) {
    throw new ValidationError('The request body must be a JSON object');
  }

  const { nameKey, schoolKey, includePossible } = body as Record<string, unknown>;

  return {
    locale,
    nameKey: checkKey(nameKey, 'nameKey'),
    schoolKey: checkKey(schoolKey, 'schoolKey'),
    includePossible: checkIncludePossible(includePossible),
  };
}
