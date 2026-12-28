import { useTranslations } from 'next-intl';
import type { StoryCard } from '@/app/types/api/story.types';
import { PREVIEW_HEIGHT, PREVIEW_WIDTH, useCardCanvas } from '../../hooks/useCardCanvas';

interface CardPreviewProps {
  card: StoryCard;
  isSelected: boolean;
  onSelect: () => void;
}

/** A card as it is downloaded, to be chosen. */
export function CardPreview({ card, isSelected, onSelect }: CardPreviewProps) {
  const t = useTranslations('Search.story.card');
  const canvasRef = useCardCanvas(card);

  return (
    <button
      type="button"
      aria-pressed={isSelected}
      aria-label={`${t(card.id)}. ${card.headline}`}
      onClick={onSelect}
      className={`block cursor-pointer rounded-2xl transition-[scale,opacity] duration-300 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-accent motion-reduce:transition-none ${isSelected ? 'ring-3 ring-accent ring-offset-3 ring-offset-bg' : 'scale-90 opacity-50 hover:opacity-80'}`}
    >
      <canvas
        ref={canvasRef}
        width={PREVIEW_WIDTH}
        height={PREVIEW_HEIGHT}
        aria-hidden="true"
        className="h-(--card-height) w-auto rounded-2xl"
      />
    </button>
  );
}
