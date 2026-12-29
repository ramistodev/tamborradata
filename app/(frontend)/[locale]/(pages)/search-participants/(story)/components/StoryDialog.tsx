import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import type { StoryLink } from '@/app/types/api/participants.types';
import { useFontReady } from '../hooks/useFontReady';
import { useStoryDialog } from '../hooks/useStoryDialog';
import { anybody } from '../story-fonts';
import { storyColors } from '../utils/tones';
import { PossibleMatchQuestion } from './PossibleMatchQuestion';
import { StoryContent } from './StoryContent';

interface StoryDialogProps {
  nameKey: string;
  schoolKey: string;
  link: StoryLink;
  onClose: () => void;
}

export function StoryDialog({ nameKey, schoolKey, link, onClose }: StoryDialogProps) {
  const t = useTranslations('Search.story');
  const { dialogRef, close } = useStoryDialog();
  const isFontReady = useFontReady(`850 48px ${anybody.style.fontFamily}`);
  const { years, possible } = link;
  /** `null` until the user answers, when there is something to ask. */
  const [includePossible, setIncludePossible] = useState<boolean | null>(possible ? null : false);

  // The opening starts again when they change, so they are always the same list
  const storyYears = useMemo(
    () =>
      possible && includePossible ? [...years, ...possible.years].sort((a, b) => a - b) : years,
    [years, possible, includePossible]
  );

  function renderContent() {
    // Only an instant, and the background is already the one of the opening
    if (!isFontReady) return null;

    if (possible && includePossible === null) {
      return (
        <PossibleMatchQuestion match={possible} onAnswer={setIncludePossible} onClose={close} />
      );
    }

    return (
      <StoryContent
        nameKey={nameKey}
        schoolKey={schoolKey}
        includePossible={includePossible === true}
        years={storyYears}
        onClose={close}
      />
    );
  }

  return (
    <dialog
      ref={dialogRef}
      aria-label={t('label')}
      onClose={onClose}
      style={storyColors}
      className={`${anybody.variable} fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden border-0 bg-[#08101f] p-0 text-text`}
    >
      {renderContent()}
    </dialog>
  );
}
