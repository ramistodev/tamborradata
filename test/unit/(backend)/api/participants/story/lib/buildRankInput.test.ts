import { describe, expect, it } from 'vitest';
import { buildRankInput } from '@/app/(backend)/api/participants/story/[locale]/lib/buildRankInput';
import { questionInputTypes } from '@/app/types/api/story.types';
import { rankingOf } from '@/test/fixtures/story';

const TIED = rankingOf('id', '10:A:9 11:B:8 12:C:8 13:D:8 14:E:8 15:F:8 16:G:8 17:H:8 18:I:7');

describe('buildRankInput', () => {
  it('never offers a position tied with the answer and leaves room between options', () => {
    let optionQuestions = 0;

    for (let i = 0; i < 500; i++) {
      const input = buildRankInput(14, TIED, Math.random, 'es');
      if (input.type !== questionInputTypes.options) continue;
      optionQuestions++;
      const ranks = input.options.map(({ value }) => Number(value));

      expect(ranks).toHaveLength(3);
      expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
      expect(ranks[0]).toBeGreaterThanOrEqual(1);
      expect(ranks.filter((rank) => rank >= 11 && rank <= 17)).toEqual([14]);
      expect(ranks[1] - ranks[0]).toBeGreaterThan(3);
      expect(ranks[2] - ranks[1]).toBeGreaterThan(3);
    }

    expect(optionQuestions).toBeGreaterThan(0);
  });

  it('writes the thousands of an option apart, but not in its value', () => {
    expect(buildRankInput(1776, [], () => 0.5, 'es')).toMatchObject({
      options: expect.arrayContaining([{ value: '1776', label: '1.776' }]),
    });
  });

  it('starts the range at 1 for the first position', () => {
    expect(buildRankInput(1, [], () => 0, 'es')).toEqual({
      type: questionInputTypes.range,
      min: 1,
      max: 31,
      margin: 2,
      start: 16,
    });
  });
});
