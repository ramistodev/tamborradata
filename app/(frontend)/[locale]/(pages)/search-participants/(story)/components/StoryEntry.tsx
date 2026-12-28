'use client';
import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import type { ParticipantsResponse } from '@/app/types/api/participants.types';

const BANNER_SIZE = 'h-43 w-full rounded-2xl sm:h-47';

// The animations are only downloaded by who finds a participant, and the story by who opens it
const StoryBanner = dynamic(() => import('./StoryBanner').then((module) => module.StoryBanner), {
  ssr: false,
  loading: () => <div aria-hidden="true" className={`bg-[#0050cc] ${BANNER_SIZE}`} />,
});
const StoryDialog = dynamic(() => import('./StoryDialog').then((module) => module.StoryDialog), {
  ssr: false,
});

interface StoryEntryProps {
  record: ParticipantsResponse;
  /** With several results the full name is needed to know whose story it is. */
  isOnlyOne: boolean;
}

/** The way into the story of a participant. */
export function StoryEntry({ record, isOnlyOne }: StoryEntryProps) {
  const { name, nameKey, school, participations } = record;
  const [isOpen, setIsOpen] = useState(false);
  const years = useMemo(
    () => [...new Set(participations.map(({ year }) => year))].sort((a, b) => a - b),
    [participations]
  );

  return (
    <>
      <StoryBanner
        name={name}
        years={years}
        isOnlyOne={isOnlyOne}
        isPaused={isOpen}
        onOpen={() => setIsOpen(true)}
        className={BANNER_SIZE}
      />
      {isOpen && (
        <StoryDialog
          nameKey={nameKey}
          schoolKey={school.schoolKey}
          years={years}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
