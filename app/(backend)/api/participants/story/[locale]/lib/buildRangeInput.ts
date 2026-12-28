import { questionInputTypes, type RangeInput } from '@/app/types/api/story.types';

/** A slider in the middle, or at the beginning when the middle would already be a correct answer. */
export function buildRangeInput(
  answer: number,
  { min, max, margin }: Pick<RangeInput, 'min' | 'max' | 'margin'>
): RangeInput {
  const middle = Math.round((min + max) / 2);
  const isGivenAway = Math.abs(answer - middle) <= margin;

  return {
    type: questionInputTypes.range,
    min,
    max,
    margin,
    start: isGivenAway ? min : middle,
  };
}
