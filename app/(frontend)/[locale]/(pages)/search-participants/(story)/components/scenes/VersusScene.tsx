import { useTranslations } from 'next-intl';
import type { StoryQuestion, VersusInput } from '@/app/types/api/story.types';
import { toneStyles, tones } from '../../utils/tones';
import { InputHint } from '../inputs/InputHint';

interface VersusSceneProps {
  title: string;
  text: string | null;
  question: StoryQuestion;
  input: VersusInput;
  answer: string | undefined;
  onAnswer: (value: string) => void;
}

/** Long surnames get smaller instead of leaving the screen. */
const getFontSize = (label: string) => `min(8rem, ${110 / Math.max(label.length, 4)}vw)`;

/** The screen split in two, one option on each half and the question between them. */
export function VersusScene({ title, text, question, input, answer, onAnswer }: VersusSceneProps) {
  const t = useTranslations('Search.story');
  const isAnswered = answer !== undefined;
  const [top, bottom] = input.options;
  const { correct, wrong } = question.feedback;

  const renderHalf = ({ value, label }: typeof top, className: string) => (
    <button
      type="button"
      data-half
      aria-pressed={value === answer}
      aria-disabled={isAnswered}
      onClick={() => onAnswer(value)}
      style={{ flexGrow: isAnswered && value === question.answer ? 1.8 : 1 }}
      className={`flex min-h-0 basis-0 cursor-pointer items-center justify-center px-4 text-text transition-[flex-grow] duration-500 focus-visible:outline-4 focus-visible:-outline-offset-8 focus-visible:outline-text motion-reduce:transition-none ${isAnswered ? '' : 'group'} ${className}`}
    >
      <span
        style={{ fontSize: getFontSize(label) }}
        className={`story-display wrap-anywhere transition-[scale,opacity] duration-300 group-hover:scale-105 ${isAnswered && value !== question.answer ? 'scale-75 opacity-50' : ''}`}
      >
        {label}
      </span>
    </button>
  );

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {renderHalf(top, 'bg-[color-mix(in_srgb,var(--story-bg)_78%,var(--story-accent))] pt-16')}
      <div className="flex min-h-32 flex-col items-center justify-center gap-2 bg-(--story-text) px-5 py-5 text-center text-(--story-bg)">
        {/* It takes the place of the question, where the eyes already are */}
        <div role="status">
          {isAnswered && (
            <p data-feedback className="story-display text-2xl sm:text-4xl">
              {answer === question.answer ? correct : wrong}
            </p>
          )}
        </div>
        <h2
          data-title
          className={isAnswered ? 'sr-only' : 'story-display text-2xl text-balance sm:text-4xl'}
        >
          {title}
        </h2>
        {text && !isAnswered && (
          <p data-enter className="text-base text-pretty opacity-80 sm:text-lg">
            {text}
          </p>
        )}
        {!isAnswered && <InputHint text={t('hints.choose')} />}
      </div>
      <div style={toneStyles[tones.accent]} className="contents">
        {renderHalf(bottom, 'bg-bg pb-32')}
      </div>
    </div>
  );
}
