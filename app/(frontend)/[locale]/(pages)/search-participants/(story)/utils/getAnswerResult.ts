import { questionInputTypes, type StoryQuestion } from '@/app/types/api/story.types';

export const answerResults = {
  correct: 'correct',
  almost: 'almost',
  wrong: 'wrong',
} as const;

export type AnswerResult = (typeof answerResults)[keyof typeof answerResults];

export function getAnswerResult({ answer, input }: StoryQuestion, given: string): AnswerResult {
  if (given === answer) return answerResults.correct;

  const isAlmost =
    input.type === questionInputTypes.range &&
    Math.abs(Number(given) - Number(answer)) <= input.margin;

  return isAlmost ? answerResults.almost : answerResults.wrong;
}
