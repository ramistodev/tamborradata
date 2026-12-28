import { useEffect, useRef, useState } from 'react';
import type { CardId, StoryCard } from '@/app/types/api/story.types';
import { usePrefersReducedMotion } from '../../../../hooks/usePrefersReducedMotion';

/** The chosen card is the one in the middle, whether it was moved there or touched. */
export function useCenteredCard(cards: StoryCard[]) {
  const [selectedId, setSelectedId] = useState(cards[0].id);
  const listRef = useRef<HTMLDivElement>(null);
  /** Card the list is moving to: the ones it passes by are not chosen. */
  const target = useRef<CardId | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    // Only the line down the middle counts. Between two cards, the last one stays
    const observer = new IntersectionObserver(
      (entries) => {
        const centered = entries.find(({ isIntersecting }) => isIntersecting);
        if (!centered) return;

        const id = (centered.target as HTMLElement).dataset.card as CardId;
        if (target.current !== null && target.current !== id) return;
        target.current = null;
        setSelectedId(id);
      },
      { root: list, rootMargin: '0px -50% 0px -50%' }
    );
    list.querySelectorAll('[data-card]').forEach((card) => observer.observe(card));

    // Moving the list by hand stops the movement
    const release = () => {
      target.current = null;
    };
    list.addEventListener('pointerdown', release);
    list.addEventListener('wheel', release, { passive: true });

    return () => {
      observer.disconnect();
      list.removeEventListener('pointerdown', release);
      list.removeEventListener('wheel', release);
    };
  }, [cards]);

  function select(id: CardId) {
    target.current = id === selectedId ? null : id;
    setSelectedId(id);
    listRef.current
      ?.querySelector(`[data-card="${id}"]`)
      ?.scrollIntoView({
        inline: 'center',
        block: 'nearest',
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
  }

  return { listRef, selected: cards.find(({ id }) => id === selectedId) ?? cards[0], select };
}
