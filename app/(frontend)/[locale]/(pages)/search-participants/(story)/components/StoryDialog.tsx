import { useState } from 'react';
import { useTranslations } from 'next-intl';
import type { StoryBody } from '@/app/types/api/story.types';
import { Button } from '../../../../components/ui';
import { useStoryQuery } from '../../../../hooks/query/useStoryQuery';
import { NotFoundError, RateLimitedError } from '../../../../lib/errors';
import { useFontReady } from '../hooks/useFontReady';
import { useStoryDialog } from '../hooks/useStoryDialog';
import { anybody } from '../story-fonts';
import { useStoryTotals } from '../StoryTotals';
import { storyColors } from '../utils/tones';
import { Drum } from './Drum';
import { StoryOpening } from './StoryOpening';
import { StoryPlayer } from './StoryPlayer';

interface StoryDialogProps extends StoryBody {
  /** Editions of the person, from the oldest to the latest. */
  years: number[];
  onClose: () => void;
}

function getErrorKey(error: Error) {
  if (error instanceof RateLimitedError) return 'rateLimited';
  // The search already has the latest edition, but its statistics are not published yet
  return error instanceof NotFoundError ? 'notReady' : 'error';
}

export function StoryDialog({ nameKey, schoolKey, years, onClose }: StoryDialogProps) {
  const t = useTranslations('Search.story');
  const { dialogRef, close } = useStoryDialog();
  const totals = useStoryTotals();
  const isFontReady = useFontReady(`850 48px ${anybody.style.fontFamily}`);
  const { data: story, error, isFetching, refetch } = useStoryQuery(nameKey, schoolKey);
  // Without the figures of the page there is nothing to tell while the story loads
  const [isOpening, setIsOpening] = useState(totals !== null);

  function renderContent() {
    // Only an instant, and the background is already the one of the opening
    if (!isFontReady) return null;

    if (isOpening && totals) {
      return (
        <StoryOpening
          totals={totals}
          years={years}
          isReady={!isFetching}
          onFinish={() => setIsOpening(false)}
          onClose={close}
        />
      );
    }

    if (story) return <StoryPlayer story={story} onClose={close} />;

    return (
      <div className="flex h-full flex-col items-center justify-center gap-6 p-6 text-center">
        <Drum className={`w-28 ${isFetching ? 'animate-bounce motion-reduce:animate-none' : ''}`} />
        <p role="status" className="max-w-sm text-lg text-text-secondary">
          {isFetching && t('loading')}
          {!isFetching && error && t(getErrorKey(error))}
        </p>
        <div className="flex gap-3">
          {!isFetching && !(error instanceof NotFoundError) && (
            <Button onClick={() => refetch()}>{t('retry')}</Button>
          )}
          <Button variant="ghost" onClick={close}>
            {t('close')}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label={t('label')}
      onClose={onClose}
      style={storyColors}
      className={`${anybody.variable} fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden border-0 p-0 text-text ${isOpening ? 'bg-[#08101f]' : 'bg-bg'}`}
    >
      {renderContent()}
    </dialog>
  );
}
