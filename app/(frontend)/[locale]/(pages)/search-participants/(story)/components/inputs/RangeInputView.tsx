import { useState } from 'react';
import type { CSSProperties } from 'react';
import { useTranslations } from 'next-intl';
import type { RangeInput } from '@/app/types/api/story.types';
import { Button } from '../../../../../components/ui';
import { useNumberFormat } from '../../hooks/useNumberFormat';
import { InputHint } from './InputHint';
import type { InputProps } from './types';

const THUMB = '2rem';

export function RangeInputView({ input, solution, answer, onAnswer }: InputProps<RangeInput>) {
  const t = useTranslations('Search.story');
  const formatNumber = useNumberFormat();
  const { min, max, start } = input;
  const [value, setValue] = useState(answer ? Number(answer) : start);
  const [isTouched, setIsTouched] = useState(false);
  const isAnswered = answer !== undefined;
  const getPosition = (number: number) => {
    const ratio = (number - min) / (max - min);
    // The centre of the thumb never reaches the ends of the track
    return `calc(${ratio} * (100% - ${THUMB}) + ${THUMB} / 2)`;
  };

  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-6 [@media(max-height:780px)]:gap-2">
      <output className="story-display text-8xl [@media(max-height:780px)]:text-6xl [@media(max-height:600px)]:text-4xl! tabular-nums">
        {formatNumber(value)}
      </output>
      <div className="relative w-full pb-10">
        <input
          type="range"
          aria-label={t('yourAnswer')}
          min={min}
          max={max}
          value={value}
          disabled={isAnswered}
          onPointerDown={() => setIsTouched(true)}
          onChange={(event) => {
            setValue(Number(event.target.value));
            setIsTouched(true);
          }}
          style={{ '--filled': getPosition(value) } as CSSProperties}
          className="h-11 w-full cursor-pointer appearance-none bg-transparent disabled:pointer-events-none [&::-moz-range-thumb]:size-8 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-accent [&::-moz-range-track]:h-2 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-[linear-gradient(to_right,var(--accent)_var(--filled),var(--border-strong)_var(--filled))] [&::-webkit-slider-runnable-track]:h-2 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-[linear-gradient(to_right,var(--accent)_var(--filled),var(--border-strong)_var(--filled))] [&::-webkit-slider-thumb]:-mt-3 [&::-webkit-slider-thumb]:size-8 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent"
        />
        <div aria-hidden="true" className="flex justify-between text-sm">
          <span>{formatNumber(min)}</span>
          <span>{formatNumber(max)}</span>
        </div>
        {!isTouched && !isAnswered && (
          <span className="pointer-events-none absolute inset-x-0 top-11 flex justify-center">
            <InputHint text={t('hints.slide')} />
          </span>
        )}
        {isAnswered && (
          <span
            style={{ left: getPosition(Number(solution)) }}
            className="absolute top-9 -translate-x-1/2"
          >
            <span
              data-solution
              className="block rounded-lg bg-accent px-3 py-1.5 story-display text-lg text-bg"
            >
              {formatNumber(Number(solution))}
            </span>
          </span>
        )}
      </div>
      <Button className={isAnswered ? 'invisible' : ''} onClick={() => onAnswer(String(value))}>
        {t('check')}
      </Button>
    </div>
  );
}
