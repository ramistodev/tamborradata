import type { OptionsInput } from '@/app/types/api/story.types';
import { getChoiceStyles } from './choiceStyles';
import type { InputProps } from './types';

export function OptionsInputView({ input, solution, answer, onAnswer }: InputProps<OptionsInput>) {
  return (
    <div className="mx-auto flex max-w-md flex-col gap-3">
      {input.options.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          aria-pressed={value === answer}
          aria-disabled={answer !== undefined}
          onClick={() => onAnswer(value)}
          className={`rounded-xl border-2 px-6 py-5 [@media(max-height:780px)]:py-3 story-display text-2xl transition-[background-color,border-color,scale] ${getChoiceStyles(value, solution, answer)}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
