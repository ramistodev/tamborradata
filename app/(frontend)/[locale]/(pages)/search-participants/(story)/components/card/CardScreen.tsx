import { useState } from 'react';
import { useTranslations } from 'next-intl';
import type { StoryCard } from '@/app/types/api/story.types';
import { DragScroll } from '../../../../../components/ui';
import { useCenteredCard } from '../../hooks/useCenteredCard';
import { CardActions } from './CardActions';
import { CardPreview } from './CardPreview';

interface CardScreenProps {
  cards: StoryCard[];
  /** The same ones without what is needed to find the person. */
  anonymousCards: StoryCard[];
}

export function CardScreen({ cards, anonymousCards }: CardScreenProps) {
  const t = useTranslations('Search.story.card');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const shownCards = isAnonymous ? anonymousCards : cards;
  const { listRef, selected, select } = useCenteredCard(shownCards);

  return (
    <div className="m-auto flex w-full flex-col gap-4 [@media(max-height:780px)]:gap-2">
      <div className="flex flex-col gap-2 text-center">
        <h2
          data-title
          className="story-display text-3xl text-balance sm:text-5xl [@media(max-height:780px)]:text-xl"
        >
          {t('title')}
        </h2>
        <p
          data-enter
          className="text-pretty text-text-secondary [@media(max-height:780px)]:text-sm"
        >
          {t('text')}
        </p>
        <label
          data-enter
          className="mx-auto flex min-h-11 cursor-pointer items-center gap-2 text-sm text-balance"
        >
          <input
            type="checkbox"
            checked={isAnonymous}
            onChange={({ target }) => setIsAnonymous(target.checked)}
            className="size-5 shrink-0 cursor-pointer accent-accent"
          />
          {t('anonymous')}
        </label>
      </div>
      {/* From side to side of the screen, with room for any card to reach the middle. The snap is
          only for the finger: with the mouse it would fight the drag */}
      <DragScroll
        ref={listRef}
        className="@container -mx-5 cursor-grab snap-x snap-mandatory scrollbar-none [--card-height:min(44dvh,35rem,100dvh-32.5rem)] [@media(max-height:780px)]:[--card-height:31dvh] [@media(max-height:600px)]:[--card-height:26dvh]! pointer-fine:snap-none"
      >
        {/* Half of the width of a card is 9/32 of its height */}
        <ul className="flex w-max gap-2 px-[calc(50cqw-var(--card-height)*9/32)] py-3">
          {shownCards.map((card) => (
            <li key={card.id} data-card={card.id} data-enter className="shrink-0 snap-center">
              <CardPreview
                card={card}
                isSelected={card === selected}
                onSelect={() => select(card.id)}
              />
            </li>
          ))}
        </ul>
      </DragScroll>
      {/* A new one for each card, so the notice of another one is not left there */}
      <CardActions key={selected.id} card={selected} />
    </div>
  );
}
