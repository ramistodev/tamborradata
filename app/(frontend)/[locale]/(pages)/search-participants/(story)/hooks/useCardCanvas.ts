import { useEffect, useRef } from 'react';
import type { StoryCard } from '@/app/types/api/story.types';
import { usePrefersReducedMotion } from '../../../../hooks/usePrefersReducedMotion';
import { playCard } from '../motion/cardMotion';
import { buildCardContent, loadCardAssets } from '../utils/card/cardContent';
import { CARD_HEIGHT, CARD_WIDTH } from '../utils/card/constants';
import { drawCard } from '../utils/card/drawCard';
import { FINAL_FRAME } from '../utils/card/types';

/** The preview is drawn many times a second, so it is smaller than the downloaded card. */
const PREVIEW_SCALE = 0.6;

export const PREVIEW_WIDTH = CARD_WIDTH * PREVIEW_SCALE;
export const PREVIEW_HEIGHT = CARD_HEIGHT * PREVIEW_SCALE;

/** Plays a card while it is on the screen. */
export function useCardCanvas(card: StoryCard) {
  const reducedMotion = usePrefersReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    let isCurrent = true;
    let stop = () => {};

    const content = buildCardContent(card);

    loadCardAssets().then(() => {
      if (!isCurrent) return;

      const frame = reducedMotion ? FINAL_FRAME : { progress: 0, beat: 0 };
      const draw = () => {
        context.setTransform(PREVIEW_SCALE, 0, 0, PREVIEW_SCALE, 0, 0);
        drawCard(context, content, frame);
      };
      draw();
      if (reducedMotion) return;

      const timeline = playCard(frame, draw);
      const observer = new IntersectionObserver(
        // The last one: several changes can arrive together
        (entries) =>
          void (entries[entries.length - 1].isIntersecting ? timeline.play() : timeline.pause()),
        { threshold: 0.4 }
      );
      observer.observe(canvas);
      stop = () => {
        observer.disconnect();
        timeline.kill();
      };
    });

    return () => {
      isCurrent = false;
      stop();
    };
  }, [card, reducedMotion]);

  return canvasRef;
}
