import type { TimelineInput } from '@/app/types/api/story.types';
import { getChoiceStyles } from './choiceStyles';
import type { InputProps } from './types';

export function TimelineInputView({
  input,
  solution,
  answer,
  onAnswer,
}: InputProps<TimelineInput>) {
  return (
    <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
      {input.years.map(String).map((year) => (
        <button
          key={year}
          type="button"
          aria-pressed={year === answer}
          aria-disabled={answer !== undefined}
          onClick={() => onAnswer(year)}
          className={`rounded-xl border-2 py-4 [@media(max-height:600px)]:py-2.5! story-display text-xl transition-[background-color,border-color,scale] ${getChoiceStyles(year, solution, answer)}`}
        >
          {year}
        </button>
      ))}
    </div>
  );
}
