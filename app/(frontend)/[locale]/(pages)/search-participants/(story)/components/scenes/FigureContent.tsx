import { trends, type StoryFigure, type Trend } from '@/app/types/api/story.types';
import { Icons } from '../../../../../components/Icons';
import { useNumberFormat } from '../../hooks/useNumberFormat';

const TREND_ROTATION: Record<Trend, string> = {
  [trends.up]: '-rotate-90',
  [trends.down]: 'rotate-90',
  [trends.equal]: '',
};

export function FigureContent({ figure }: { figure: StoryFigure }) {
  const formatNumber = useNumberFormat();
  const { value, previous, trend } = figure;

  return (
    <div className="flex items-center justify-center gap-4 story-display sm:gap-8">
      {previous !== null && (
        <span className="text-5xl text-text-tertiary sm:text-7xl">{formatNumber(previous)}</span>
      )}
      {trend && (
        <span
          data-trend
          className="grid size-12 place-items-center rounded-full bg-accent text-bg sm:size-16"
        >
          <Icons.ArrowRight className={`size-6 sm:size-8 ${TREND_ROTATION[trend]}`} />
        </span>
      )}
      <span
        data-number
        data-punch
        data-from={previous ?? 0}
        data-to={value}
        className="text-[clamp(4.5rem,22vw,10rem)] text-accent tabular-nums"
      >
        {formatNumber(value)}
      </span>
    </div>
  );
}
