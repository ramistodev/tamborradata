import type { CSSProperties, MouseEvent } from 'react';
import { useFormatter, useTranslations } from 'next-intl';
import { Icons } from '../../../../components/Icons';
import { useArrowKeys } from '../hooks/useArrowKeys';
import { useStoryOpening } from '../hooks/useStoryOpening';
import { fieldColors } from '../utils/drawDotField';
import { GROUPED } from '../utils/groupedNumbers';
import { isTapToContinue } from '../utils/isTapToContinue';
import { Drum } from './Drum';

interface StoryOpeningProps {
  totals: {
    totalParticipations: number;
    startYear: number;
    endYear: number;
    editionsCount: number;
  };
  years: number[];
  isReady: boolean;
  onFinish: () => void;
  onClose: () => void;
}

/** Always at night, with any theme: the dots are the light. */
const NIGHT = {
  '--bg': fieldColors.background,
  '--text': '#ffffff',
  '--accent': '#4d8cff',
} as CSSProperties;

const TITLE = 'story-display text-[clamp(4rem,17vw,6.5rem)] [@media(max-height:700px)]:text-6xl';

/** How a story starts, with what the page already knew, while the rest arrives. */
export function StoryOpening({ totals, years, isReady, onFinish, onClose }: StoryOpeningProps) {
  const t = useTranslations('Search.story');
  const format = useFormatter();
  const { totalParticipations: total, startYear, endYear, editionsCount } = totals;
  const { rootRef, canvasRef, drumRef, waveRef, isZoomed, isWaiting, next } = useStoryOpening({
    total,
    editionsCount,
    years,
    isReady,
    onFinish,
  });
  useArrowKeys({ onNext: next });
  const mine = t('opening.mine', { count: years.length });

  function handleTap(event: MouseEvent) {
    if (isTapToContinue(event)) next();
  }

  return (
    <div
      ref={rootRef}
      style={NIGHT}
      onClick={handleTap}
      className="relative flex h-full cursor-pointer flex-col bg-bg text-text select-none"
    >
      <header className="relative flex items-center justify-between px-4 pt-4">
        <p className="font-bold">Tamborradata Story</p>
        <button
          type="button"
          aria-label={t('close')}
          onClick={onClose}
          className="grid size-11 cursor-pointer place-items-center rounded-full"
        >
          <Icons.CloseIcon />
        </button>
      </header>

      {/* Both texts share the place, so the dots do not move when one replaces the other */}
      <div className="mx-auto grid w-full max-w-lg px-5 pt-2 pb-6 *:col-start-1 *:row-start-1">
        <div data-first aria-hidden={isZoomed}>
          <h2 data-number data-from={0} data-to={total} className={`${TITLE} tabular-nums`}>
            {format.number(total, GROUPED)}
          </h2>
          <p data-enter className="mt-3 text-lg text-pretty sm:text-2xl">
            {t('opening.total', { from: String(startYear), to: String(endYear) })}
          </p>
        </div>
        <h2 data-second aria-hidden={!isZoomed} className={`invisible text-balance ${TITLE}`}>
          {mine}
        </h2>
      </div>

      <div className="relative min-h-0 flex-1">
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full" />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-linear-to-t from-bg from-35% to-transparent" />
      </div>

      <div
        ref={waveRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 [clip-path:circle(0%_at_50%_100%)]"
      />

      <button
        ref={drumRef}
        type="button"
        onClick={next}
        className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 cursor-pointer flex-col items-center gap-1 rounded-xl px-3 pt-2 text-sm"
      >
        <Drum
          className={`w-20 [@media(max-height:700px)]:w-14 ${isWaiting ? 'animate-bounce motion-reduce:animate-none' : ''}`}
        />
        {isWaiting ? t('opening.waiting') : t('opening.tap')}
      </button>

      <p aria-live="polite" className="sr-only">
        {isZoomed && `${mine} ${format.list(years.map(String))}`}
      </p>
    </div>
  );
}
