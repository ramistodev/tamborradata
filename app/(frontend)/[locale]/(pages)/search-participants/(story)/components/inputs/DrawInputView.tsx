import { useFormatter, useTranslations } from 'next-intl';
import type { DrawInput } from '@/app/types/api/story.types';
import { Button } from '../../../../../components/ui';
import { useDrawing } from '../../hooks/useDrawing';
import { buildPath, getX, getY, toRatios } from '../../utils/chartGeometry';
import { YearAxis } from '../scenes/YearAxis';
import { InputHint } from './InputHint';
import type { InputProps } from './types';

/** Only the editions with data can be drawn: the rest have nothing to be compared with. */
export function DrawInputView({
  input,
  answer,
  drawing,
  onAnswer,
}: InputProps<DrawInput> & { drawing?: number[] }) {
  const t = useTranslations('Search.story');
  const format = useFormatter();
  const points = input.points.filter(({ value }) => value !== null);
  const isAnswered = answer !== undefined;
  const { heights, peak, isTouched, pointerHandlers, handleKeyDown } = useDrawing(
    points.length,
    isAnswered,
    drawing
  );

  return (
    <div className="flex flex-col items-center gap-6 [@media(max-height:700px)]:gap-3">
      <div className="w-full">
        <div
          {...pointerHandlers}
          className="relative h-56 [@media(max-height:700px)]:h-40 cursor-crosshair touch-none rounded-xl border-2 border-border-strong bg-card select-none sm:h-72"
        >
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-0 size-full"
          >
            <path
              d={buildPath(heights)}
              fill="none"
              stroke="var(--accent)"
              strokeWidth={isAnswered ? 3 : 5}
              strokeDasharray={isAnswered ? '2 8' : undefined}
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {isAnswered && (
            <svg
              data-solution-line
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="absolute inset-0 size-full"
            >
              <path
                d={buildPath(toRatios(points.map(({ value }) => value)))}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          )}
          {!isTouched && !isAnswered && (
            <span className="pointer-events-none absolute inset-x-0 top-1/5 flex justify-center">
              <InputHint text={t('hints.draw')} />
            </span>
          )}
          {!isAnswered &&
            points.map(({ label }, index) => (
              <span
                key={label}
                role="slider"
                tabIndex={0}
                aria-orientation="vertical"
                aria-label={label}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(heights[index] * 100)}
                aria-valuetext={format.number(heights[index], { style: 'percent' })}
                onKeyDown={(event) => handleKeyDown(event, index)}
                style={{
                  left: `${getX(index, points.length)}%`,
                  top: `${getY(heights[index])}%`,
                }}
                className={`absolute -translate-1/2 rounded-full border-3 border-accent ${index === peak ? 'size-6 bg-accent' : 'size-4 bg-bg'}`}
              />
            ))}
        </div>
        <YearAxis years={points.map(({ label }) => label)} />
      </div>
      {isAnswered ? (
        <p className="flex gap-6 text-sm">
          <span>┄ {t('yourLine')}</span>
          <span>━ {t('realLine')}</span>
        </p>
      ) : (
        <Button
          disabled={peak === null}
          onClick={() => peak !== null && onAnswer(points[peak].label, heights)}
        >
          {t('check')}
        </Button>
      )}
    </div>
  );
}
