import { useTranslations } from 'next-intl';
import {
  editionStatuses,
  type EditionStatus,
  type StoryEdition,
} from '@/app/types/api/story.types';
import { useCenteredEditions } from '../../hooks/useCenteredEditions';
import { edges, FadeEdge } from './FadeEdge';

const STATUS_STYLES: Record<EditionStatus, string> = {
  [editionStatuses.complete]: 'border-border-strong text-text-secondary',
  [editionStatuses.partial]: 'border-dashed border-border-strong text-text-secondary',
  [editionStatuses.noData]: 'border-transparent text-text-tertiary line-through',
};

export function EditionsContent({ editions }: { editions: StoryEdition[] }) {
  const t = useTranslations('Search.story');
  const viewportRef = useCenteredEditions<HTMLUListElement>();
  const hasPartial = editions.some(({ status }) => status === editionStatuses.partial);
  const gap = editions.find(({ status }) => status === editionStatuses.noData);

  return (
    <div className="flex flex-col gap-5">
      <div className="group relative">
        <FadeEdge edge={edges.top} className="hidden h-20 group-data-more-above:block" />
        <FadeEdge edge={edges.bottom} className="hidden h-20 group-data-more-below:block" />
        {/* It cannot be scrolled: the rest of the editions are only hinted */}
        <ul
          ref={viewportRef}
          className="relative -m-1 grid max-h-76 grid-cols-4 gap-2 overflow-hidden p-1 sm:grid-cols-7 sm:gap-3 [@media(max-height:780px)]:max-h-62"
        >
          {editions.map(({ year, status, isMine }) => (
            <li
              key={year}
              data-edition
              className={`relative grid h-13 [@media(max-height:780px)]:h-10 place-items-center rounded-lg border-2 story-display sm:h-16 sm:text-lg ${STATUS_STYLES[status]}`}
            >
              {year}
              {isMine && (
                <span
                  data-mine
                  className="absolute -inset-0.5 grid place-items-center rounded-lg bg-accent text-lg text-bg sm:text-xl"
                >
                  <span aria-hidden="true">{year}</span>
                  <span className="sr-only">{t('mine')}</span>
                </span>
              )}
              {status !== editionStatuses.complete && (
                <span className="sr-only">
                  {t(status === editionStatuses.partial ? 'partial' : 'noData')}
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
      <p aria-hidden="true" className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-text-secondary">
        {gap && (
          <span>
            <s className="story-display">{gap.year}</s> {t('noData')}
          </span>
        )}
        {hasPartial && (
          <span className="flex items-center gap-2">
            <span className="h-4 w-6 rounded border-2 border-dashed border-border-strong" />
            {t('partial')}
          </span>
        )}
      </p>
    </div>
  );
}
