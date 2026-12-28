import type { StoryGroup } from '@/app/types/api/story.types';
import { useNumberFormat } from '../../hooks/useNumberFormat';

/** From the most to the least relevant group. */
const GROUP_COLORS = ['bg-accent', 'bg-accent/40', 'bg-border'];

/** A dot per school, together with the ones of its group. */
export function GroupsContent({ groups }: { groups: StoryGroup[] }) {
  const formatNumber = useNumberFormat();

  return (
    <div className="flex flex-col gap-8 [@media(max-height:700px)]:gap-4">
      <div aria-hidden="true" className="flex flex-wrap justify-center gap-2 sm:gap-3">
        {groups.flatMap(({ label, value }, group) =>
          Array.from({ length: value }, (_, index) => (
            <span
              key={`${label}-${index}`}
              data-dot
              className={`size-6 rounded-full sm:size-8 [@media(max-height:700px)]:size-5 ${GROUP_COLORS[group]}`}
            />
          ))
        )}
      </div>
      <ul className="grid grid-cols-3 gap-3">
        {groups.map(({ label, value }, group) => (
          <li key={label} data-group className="flex flex-col gap-1">
            <span
              aria-hidden="true"
              className={`mb-2 h-1.5 w-full rounded-full ${GROUP_COLORS[group]}`}
            />
            <span className="story-display text-3xl tabular-nums sm:text-5xl">
              {formatNumber(value)}
            </span>
            <span className="text-sm text-text-secondary sm:text-base">{label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
