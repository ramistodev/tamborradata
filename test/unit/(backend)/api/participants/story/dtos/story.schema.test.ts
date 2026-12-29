import { describe, expect, it } from 'vitest';
import { checkStoryParams } from '@/app/(backend)/api/participants/story/[locale]/dtos/story.schema';
import { ValidationError } from '@/app/(backend)/lib/errors';

const body = { nameKey: ' ane garcia ', schoolKey: 'school' };

describe('checkStoryParams', () => {
  it('trims the keys', () => {
    expect(checkStoryParams('eu', body)).toEqual({
      locale: 'eu',
      nameKey: 'ane garcia',
      schoolKey: 'school',
      includePossible: false,
    });
  });

  it('reads the answer about the editions that may be theirs', () => {
    expect(checkStoryParams('es', { ...body, includePossible: true }).includePossible).toBe(true);
  });

  it.each([
    ['fr', body],
    ['es', null],
    ['es', 'text'],
    ['es', { ...body, nameKey: '' }],
    ['es', { ...body, nameKey: 5 }],
    ['es', { ...body, includePossible: 'true' }],
    ['es', { ...body, schoolKey: 'x'.repeat(5000) }],
  ])('rejects %s %j', (locale, value) => {
    expect(() => checkStoryParams(locale, value)).toThrow(ValidationError);
  });
});
