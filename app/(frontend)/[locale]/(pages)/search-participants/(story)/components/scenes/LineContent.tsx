import { useState } from 'react';
import { useFormatter, useTranslations } from 'next-intl';
import { editionStatuses, type ChartPoint, type StoryChart } from '@/app/types/api/story.types';
import { buildPath, getX, getY, toRatios } from '../../utils/chartGeometry';
import { edges, FadeEdge } from './FadeEdge';
import { YearAxis } from './YearAxis';

/** Share of a name by edition. Each point is a button that tells its figures. */
export function LineContent({ chart }: { chart: StoryChart }) {
  const { points, hasBefore, hasAfter } = chart;
  const t = useTranslations('Search.story');
  const format = useFormatter();
  const ratios = toRatios(points.map(({ value }) => value));
  const [selected, setSelected] = useState(() =>
    Math.max(
      0,
      points.findIndex(({ isHighlighted }) => isHighlighted)
    )
  );

  const describe = ({ value, detail }: ChartPoint) =>
    value === null
      ? t('noData')
      : `${format.number(value / 100, { style: 'percent', maximumFractionDigits: 2 })} · ${detail}`;

  return (
    <div className="flex flex-col gap-5">
      <div className="relative">
        {hasBefore && <FadeEdge edge={edges.left} className="w-1/6" />}
        {hasAfter && <FadeEdge edge={edges.right} className="w-1/6" />}
        <div className="relative h-56 [@media(max-height:700px)]:h-40 border-b border-border-strong sm:h-72">
          <svg
            data-line
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute inset-0 size-full"
          >
            <path
              d={buildPath(ratios)}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="4"
              strokeLinejoin="round"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {points.map((point, index) => (
            <button
              key={point.label}
              type="button"
              aria-label={`${point.label}: ${describe(point)}`}
              aria-pressed={index === selected}
              onClick={() => setSelected(index)}
              style={{ left: `${getX(index, points.length)}%`, width: `${100 / points.length}%` }}
              className={`absolute inset-y-0 -translate-x-1/2 cursor-pointer rounded-md ${index === selected ? 'bg-accent-glow' : 'hover:bg-accent-glow'}`}
            >
              {ratios[index] !== null && (
                <span
                  data-point
                  style={{ top: `${getY(ratios[index])}%` }}
                  className={`absolute left-1/2 -mt-(--r) -ml-(--r) size-[calc(var(--r)*2)] rounded-full border-3 ${point.status === editionStatuses.partial ? 'border-text-tertiary' : 'border-accent'} ${point.isHighlighted ? 'bg-accent [--r:0.6rem]' : 'bg-bg [--r:0.35rem]'}`}
                />
              )}
            </button>
          ))}
        </div>
        <YearAxis years={points.map(({ label }) => label)} />
      </div>
      <p data-detail aria-live="polite" className="text-sm text-text-secondary sm:text-base">
        <strong className="story-display text-text">{points[selected].label}</strong> ·{' '}
        {describe(points[selected])}
      </p>
    </div>
  );
}
