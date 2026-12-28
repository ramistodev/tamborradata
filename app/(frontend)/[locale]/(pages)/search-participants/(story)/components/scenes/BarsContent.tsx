import type { ChartPoint } from '@/app/types/api/story.types';
import { useNumberFormat } from '../../hooks/useNumberFormat';

export function BarsContent({ points }: { points: ChartPoint[] }) {
  const formatNumber = useNumberFormat();
  const max = Math.max(...points.map(({ value }) => value ?? 0)) || 1;

  return (
    <ul className="flex flex-col gap-8">
      {points.map(({ label, value, isHighlighted }) => (
        <li key={label} className="flex flex-col gap-2">
          <div className="flex items-end justify-between gap-4">
            <span className="story-display text-2xl wrap-anywhere sm:text-4xl">{label}</span>
            <span
              data-number
              data-from={0}
              data-to={value ?? 0}
              className={`story-display text-4xl tabular-nums sm:text-6xl ${isHighlighted ? 'text-accent' : 'text-text-secondary'}`}
            >
              {formatNumber(value ?? 0)}
            </span>
          </div>
          <div className="h-10 sm:h-14">
            <div
              data-bar
              style={{ width: `${((value ?? 0) / max) * 100}%` }}
              className={`h-full min-w-1 origin-left rounded-lg ${isHighlighted ? 'bg-accent' : 'bg-border-strong'}`}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
