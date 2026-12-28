import type { QuestionInput } from '@/app/types/api/story.types';

export interface InputProps<Input extends QuestionInput> {
  input: Input;
  /** The right answer, to show it once there is a given one. */
  solution: string;
  answer: string | undefined;
  onAnswer: (value: string, drawing?: number[]) => void;
}
