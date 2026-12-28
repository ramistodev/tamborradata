import { describe, expect, it } from 'vitest';
import {
  buildPath,
  getRatio,
  getY,
  toRatios,
} from '@/app/(frontend)/[locale]/(pages)/search-participants/(story)/utils/chartGeometry';
import { getAnswerResult } from '@/app/(frontend)/[locale]/(pages)/search-participants/(story)/utils/getAnswerResult';
import {
  questionInputTypes,
  storyContentTypes,
  type StoryQuestion,
} from '@/app/types/api/story.types';

const rangeQuestion: StoryQuestion = {
  type: storyContentTypes.question,
  answer: '18',
  feedback: { correct: 'yes', almost: 'almost', wrong: 'no' },
  input: { type: questionInputTypes.range, min: 1, max: 31, start: 1, margin: 2 },
};

describe('getAnswerResult', () => {
  it.each([
    ['18', 'correct'],
    ['16', 'almost'],
    ['20', 'almost'],
    ['15', 'wrong'],
  ])('tells an exact answer of the range from a close one: %s', (given, expected) => {
    expect(getAnswerResult(rangeQuestion, given)).toBe(expected);
  });

  it('has no close answers in the rest', () => {
    const question = { ...rangeQuestion, input: { type: questionInputTypes.taps, max: 12 } };
    expect(getAnswerResult(question, '18')).toBe('correct');
    expect(getAnswerResult(question, '17')).toBe('wrong');
  });
});

describe('chart geometry', () => {
  it('breaks the line where there is no data', () => {
    const path = buildPath(toRatios([1, 2, null, 0]));
    expect(path.match(/M/g)).toHaveLength(2);
    expect(path.match(/L/g)).toHaveLength(1);
  });

  it('goes from a ratio to the screen and back', () => {
    expect(getRatio(getY(0.3))).toBeCloseTo(0.3);
    expect(getRatio(-50)).toBe(1);
    expect(getRatio(500)).toBe(0);
  });
});
