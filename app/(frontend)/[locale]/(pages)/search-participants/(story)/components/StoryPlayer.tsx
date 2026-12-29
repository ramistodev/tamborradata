import type { MouseEvent } from 'react';
import { useTranslations } from 'next-intl';
import {
  questionInputTypes,
  storyContentTypes,
  type StoryResponse,
} from '@/app/types/api/story.types';
import { Icons } from '../../../../components/Icons';
import { useArrowKeys } from '../hooks/useArrowKeys';
import { useStoryPlayer } from '../hooks/useStoryPlayer';
import { isTapToContinue } from '../utils/isTapToContinue';
import { toneBackgrounds, tones, toneStyles } from '../utils/tones';
import { CardScreen } from './card/CardScreen';
import { Drum } from './Drum';
import { Scene } from './scenes/Scene';

interface StoryPlayerProps {
  story: StoryResponse;
  onClose: () => void;
}

const ICON_BUTTON =
  'grid size-11 cursor-pointer place-items-center rounded-full border border-border text-text transition-colors hover:border-accent disabled:invisible';

export function StoryPlayer({ story, onClose }: StoryPlayerProps) {
  const t = useTranslations('Search.story');
  const {
    stageRef,
    waveRef,
    drumRef,
    index,
    scene,
    tone,
    nextTone,
    answer,
    drawing,
    next,
    back,
    restart,
    answerQuestion,
  } = useStoryPlayer(story);
  useArrowKeys({ onNext: next, onBack: back });
  const total = story.scenes.length + 1;
  const isVersus =
    scene?.content.type === storyContentTypes.question &&
    scene.content.input.type === questionInputTypes.versus;
  const isWaiting = scene?.content.type === storyContentTypes.question && answer === undefined;

  // A question without an answer only moves on with its own controls, and the card is the end
  const canTapAnywhere = scene !== undefined && !isWaiting;

  function handleTap(event: MouseEvent) {
    if (canTapAnywhere && isTapToContinue(event)) next();
  }

  return (
    <div
      onClick={handleTap}
      style={{ background: toneBackgrounds[tone] }}
      className={`relative flex h-full flex-col ${canTapAnywhere ? 'cursor-pointer select-none' : ''}`}
    >
      <header
        // The versus fills the whole screen, under the header and the footer
        style={toneStyles[isVersus ? tones.base : tone]}
        className="relative z-10 mx-auto flex w-full max-w-3xl items-center gap-4 px-4 pt-4"
      >
        <div
          role="progressbar"
          aria-label={t('progress')}
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={index + 1}
          className="flex flex-1 gap-1"
        >
          {Array.from({ length: total }, (_, position) => (
            <span
              key={position}
              className={`h-1 flex-1 rounded-full transition-colors duration-300 ${position <= index ? 'bg-accent' : 'bg-border'}`}
            />
          ))}
        </div>
        <button type="button" aria-label={t('close')} onClick={onClose} className={ICON_BUTTON}>
          <Icons.CloseIcon />
        </button>
      </header>

      <div
        ref={stageRef}
        style={toneStyles[isVersus ? tones.base : tone]}
        key={scene?.id ?? 'card'}
        className={
          isVersus
            ? 'absolute inset-0 text-text'
            : `mx-auto flex min-h-0 w-full flex-1 flex-col overflow-clip px-5 py-4 [@media(max-height:600px)]:py-1! text-text ${scene ? 'max-w-3xl' : 'max-w-6xl'}`
        }
      >
        {scene ? (
          <Scene scene={scene} answer={answer} drawing={drawing} onAnswer={answerQuestion} />
        ) : (
          <CardScreen cards={story.cards} anonymousCards={story.anonymousCards} />
        )}
      </div>

      <div
        ref={waveRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 [clip-path:circle(0%_at_50%_100%)]"
      />

      <footer
        style={toneStyles[nextTone]}
        className="relative z-30 mx-auto mt-auto grid w-full max-w-3xl grid-cols-[1fr_auto_1fr] items-end px-5 pb-5 [@media(max-height:600px)]:pb-3!"
      >
        <button
          type="button"
          aria-label={t('back')}
          disabled={index === 0}
          onClick={back}
          className={ICON_BUTTON}
        >
          <Icons.ArrowLeft className="size-5" />
        </button>
        {/* It stays mounted on the last screen: the wave of going back starts from it */}
        <button
          ref={drumRef}
          type="button"
          onClick={scene ? next : restart}
          className="flex cursor-pointer flex-col items-center gap-1 rounded-xl px-3 pt-2 text-sm text-text-secondary"
        >
          <Drum className="w-20 [@media(max-height:780px)]:w-14 [@media(max-height:600px)]:w-9!" />
          {!scene && t('restart')}
          {scene && (isWaiting ? t('skip') : t('next'))}
        </button>
      </footer>

      <p aria-live="polite" className="sr-only">
        {scene ? [scene.title, scene.text].filter(Boolean).join('. ') : t('card.title')}
      </p>
    </div>
  );
}
