import type { StoryRanking } from '@/app/types/api/story.types';
import { useNumberFormat } from '../../hooks/useNumberFormat';
import { edges, FadeEdge } from './FadeEdge';

export function RankingContent({ ranking }: { ranking: StoryRanking }) {
  const { rows, hasBefore, hasAfter } = ranking;
  const formatNumber = useNumberFormat();
  const max = Math.max(...rows.map(({ value }) => value)) || 1;

  return (
    <div className="relative">
      {hasBefore && <FadeEdge edge={edges.top} className="h-14" />}
      {/* The row of the person is never dimmed */}
      {hasAfter && !rows.at(-1)?.isMine && <FadeEdge edge={edges.bottom} className="h-14" />}
      <ol className="flex flex-col gap-1">
        {rows.map(({ rank, label, value, isMine }) => (
          <li
            key={`${rank}-${label}`}
            data-row
            data-mine={isMine || undefined}
            aria-current={isMine || undefined}
            className={`grid grid-cols-[2.75rem_minmax(0,1fr)_auto] items-center gap-x-3 rounded-xl px-4 story-display tabular-nums ${isMine ? 'bg-accent py-4 text-lg text-bg sm:text-2xl' : 'py-2.5 [@media(max-height:780px)]:py-1'}`}
          >
            <span className={isMine ? '' : 'text-text-tertiary'}>{formatNumber(rank)}</span>
            <span
              data-punch={isMine || undefined}
              className={`py-1 [@media(max-height:780px)]:py-0 ${isMine ? 'wrap-break-word' : 'truncate'}`}
            >
              {label}
            </span>
            <span>{formatNumber(value)}</span>
            <span
              aria-hidden="true"
              className={`col-span-2 col-start-2 mt-1 h-1 rounded-full ${isMine ? 'bg-bg/25' : 'bg-bg-hover'}`}
            >
              <span
                data-bar
                style={{ width: `${(value / max) * 100}%` }}
                className={`block h-full origin-left rounded-full ${isMine ? 'bg-bg' : 'bg-border-strong'}`}
              />
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
