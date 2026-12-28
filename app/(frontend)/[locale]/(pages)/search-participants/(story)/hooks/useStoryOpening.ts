import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { usePrefersReducedMotion } from '../../../../hooks/usePrefersReducedMotion';
import { leaveScene } from '../motion/leaveScene';
import { openingMotion } from '../motion/openingMotion';
import { isTelling } from '../motion/sceneMotion';
import { anybody } from '../story-fonts';
import { drawDotField, type DotFieldView } from '../utils/drawDotField';

const MAX_PIXEL_RATIO = 2;

interface StoryOpeningOptions {
  total: number;
  editionsCount: number;
  years: number[];
  /** The story, or its error, has arrived. */
  isReady: boolean;
  onFinish: () => void;
}

/**
 * The two scenes that are told while the story loads: every participation and the ones of the
 * person. Leaving the second one waits, on the same screen, for the story.
 */
export function useStoryOpening({
  total,
  editionsCount,
  years,
  isReady,
  onFinish,
}: StoryOpeningOptions) {
  const reducedMotion = usePrefersReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drumRef = useRef<HTMLButtonElement>(null);
  const waveRef = useRef<HTMLDivElement>(null);
  const view = useRef<DotFieldView>({ filled: 0, zoom: 0, mine: 0 });
  const running = useRef<gsap.core.Timeline | null>(null);
  const finish = useRef(onFinish);
  const [isZoomed, setIsZoomed] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    finish.current = onFinish;
  });

  useLayoutEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!root || !canvas || !context) return;

    const draw = () => {
      const { clientWidth: width, clientHeight: height } = canvas;
      if (width === 0 || height === 0) return;

      const ratio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO);
      const pixelWidth = Math.round(width * ratio);
      const pixelHeight = Math.round(height * ratio);
      // Setting the size clears the canvas, so only when it changes
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const font = anybody.style.fontFamily;
      drawDotField(context, { width, height, total, editionsCount, years, font }, view.current);
    };

    const resizeObserver = new ResizeObserver(draw);
    resizeObserver.observe(canvas);

    const gsapContext = gsap.context(() => {
      const timeline = isZoomed
        ? openingMotion.zoom(root, view.current, draw)
        : openingMotion.fill(root, view.current, draw);
      running.current = timeline;
      if (reducedMotion) timeline.progress(1);
    }, root);

    return () => {
      resizeObserver.disconnect();
      // `kill` and not `revert`: the second scene starts from where the first one ended
      gsapContext.kill();
    };
  }, [isZoomed, reducedMotion, total, editionsCount, years]);

  useEffect(() => {
    if (!isLeaving || !isReady) return;

    if (reducedMotion || !drumRef.current || !waveRef.current) {
      finish.current();
      return;
    }

    const timeline = leaveScene(drumRef.current, waveRef.current, 'var(--story-accent)', () =>
      finish.current()
    );

    return () => void timeline.kill();
  }, [isLeaving, isReady, reducedMotion]);

  /** As in the rest of the story, going on during an animation finishes it first. */
  function next() {
    if (isTelling(running.current)) running.current?.progress(1);
    else if (!isZoomed) setIsZoomed(true);
    else setIsLeaving(true);
  }

  return {
    rootRef,
    canvasRef,
    drumRef,
    waveRef,
    isZoomed,
    isWaiting: isLeaving && !isReady,
    next,
  };
}
