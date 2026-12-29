import { useState } from 'react';
import { useTranslations } from 'next-intl';
import type { StoryBody } from '@/app/types/api/story.types';
import { Button } from '../../../../components/ui';
import { useStoryQuery } from '../../../../hooks/query/useStoryQuery';
import { NotFoundError, RateLimitedError } from '../../../../lib/errors';
import { useStoryTotals } from '../StoryTotals';
import { Drum } from './Drum';
import { StoryOpening } from './StoryOpening';
import { StoryPlayer } from './StoryPlayer';

interface StoryContentProps extends StoryBody {
  /** Editions of the person, from the oldest to the latest. */
  years: number[];
  onClose: () => void;
}

function getErrorKey(error: Error) {
  if (error instanceof RateLimitedError) return 'rateLimited';
  // The search already has the latest edition, but its statistics are not published yet
  return error instanceof NotFoundError ? 'notReady' : 'error';
}

/** Asks for the story as soon as it is mounted, and opens it while it arrives. */
export function StoryContent({
  nameKey,
  schoolKey,
  includePossible,
  years,
  onClose,
}: StoryContentProps) {
  const t = useTranslations('Search.story');
  const totals = useStoryTotals();
  const {
    data: story,
    error,
    isFetching,
    refetch,
  } = useStoryQuery(nameKey, schoolKey, includePossible);
  // Without the figures of the page there is nothing to tell while the story loads
  const [isOpening, setIsOpening] = useState(totals !== null);

  if (isOpening && totals) {
    return (
      <StoryOpening
        totals={totals}
        years={years}
        isReady={!isFetching}
        onFinish={() => setIsOpening(false)}
        onClose={onClose}
      />
    );
  }

  if (story) return <StoryPlayer story={story} onClose={onClose} />;

  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 bg-bg p-6 text-center">
      <Drum className={`w-28 ${isFetching ? 'animate-bounce motion-reduce:animate-none' : ''}`} />
      <p role="status" className="max-w-sm text-lg text-text-secondary">
        {isFetching && t('loading')}
        {!isFetching && error && t(getErrorKey(error))}
      </p>
      <div className="flex gap-3">
        {!isFetching && !(error instanceof NotFoundError) && (
          <Button onClick={() => refetch()}>{t('retry')}</Button>
        )}
        <Button variant="ghost" onClick={onClose}>
          {t('close')}
        </Button>
      </div>
    </div>
  );
}
