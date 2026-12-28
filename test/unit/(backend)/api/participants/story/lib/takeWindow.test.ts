import { describe, expect, it } from 'vitest';
import { takeWindow } from '@/app/(backend)/api/participants/story/[locale]/lib/takeWindow';

const all = Array.from({ length: 100 }, (_, index) => index);

describe('takeWindow', () => {
  it.each([
    ['in the middle', 50, 42, true, true],
    ['at the start', 2, 0, false, true],
    ['at the end', 99, 84, true, false],
  ])('shows 16 of 100 with the center %s', (_, center, start, hasBefore, hasAfter) => {
    const { items, ...rest } = takeWindow(all, 16, center);

    expect(rest).toEqual({ start, hasBefore, hasAfter });
    expect(items).toHaveLength(16);
    expect(items).toContain(center);
  });

  it('shows everything when it fits', () => {
    expect(takeWindow([1, 2, 3], 16, 1)).toEqual({
      items: [1, 2, 3],
      start: 0,
      hasBefore: false,
      hasAfter: false,
    });
  });
});
