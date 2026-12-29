import { useState } from 'react';
import { useTranslations } from 'next-intl';
import type { TapsInput } from '@/app/types/api/story.types';
import { Button } from '../../../../../components/ui';
import { Drum } from '../Drum';
import { InputHint } from './InputHint';
import type { InputProps } from './types';

export function TapsInputView({ input, solution, answer, onAnswer }: InputProps<TapsInput>) {
  const t = useTranslations('Search.story');
  const [taps, setTaps] = useState(answer ? Number(answer) : 0);
  const isAnswered = answer !== undefined;

  return (
    <div className="flex flex-col items-center gap-5 [@media(max-height:780px)]:gap-2">
      <button
        type="button"
        aria-disabled={isAnswered}
        onClick={() => !isAnswered && setTaps((count) => Math.min(input.max, count + 1))}
        className="relative grid cursor-pointer place-items-center rounded-3xl p-3 transition-transform duration-75 active:scale-92 aria-disabled:cursor-default aria-disabled:active:scale-100"
      >
        <span className="sr-only">{t('hit')}</span>
        <Drum className="w-44 sm:w-56 [@media(max-height:780px)]:w-24" />
        {taps === 0 && <InputHint text={t('hints.tap')} className="absolute" />}
      </button>
      <output
        aria-label={t('hits', { count: taps })}
        className="story-display text-6xl [@media(max-height:780px)]:text-4xl"
      >
        {taps}
      </output>
      <div aria-hidden="true" className="flex flex-wrap justify-center gap-2">
        {Array.from({ length: input.max }, (_, index) => (
          <span
            key={index}
            className={`size-4 rounded-full border-2 border-accent ${index < (isAnswered ? Number(solution) : taps) ? 'bg-accent' : ''}`}
          />
        ))}
      </div>
      <div className={`flex gap-3 ${isAnswered ? 'invisible' : ''}`}>
        <Button variant="ghost" disabled={taps === 0} onClick={() => setTaps(taps - 1)}>
          {t('undo')}
        </Button>
        <Button disabled={taps === 0} onClick={() => onAnswer(String(taps))}>
          {t('check')}
        </Button>
      </div>
    </div>
  );
}
