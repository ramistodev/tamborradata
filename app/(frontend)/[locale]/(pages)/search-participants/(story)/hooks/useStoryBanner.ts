import { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { usePrefersReducedMotion } from '../../../../hooks/usePrefersReducedMotion';
import { animateBanner, type BannerAnimation } from '../motion/bannerMotion';

/** Moves the banner while it can be seen and nothing is over it. */
export function useStoryBanner(isPaused: boolean) {
  const reducedMotion = usePrefersReducedMotion();
  const bannerRef = useRef<HTMLButtonElement>(null);
  const animation = useRef<BannerAnimation | null>(null);

  // Before the first paint, so the drum is not seen in its place before it enters
  useLayoutEffect(() => {
    const banner = bannerRef.current;
    if (!banner || reducedMotion) return;

    const context = gsap.context(() => {
      animation.current = animateBanner(banner);
    }, banner);
    const { setVisible, pullTowards, release } = animation.current!;
    const observer = new IntersectionObserver(
      // The last one: several changes can arrive together
      (entries) => setVisible(entries[entries.length - 1].isIntersecting),
      { threshold: 0.35 }
    );
    observer.observe(banner);
    banner.addEventListener('pointermove', pullTowards);
    banner.addEventListener('pointerleave', release);

    return () => {
      observer.disconnect();
      banner.removeEventListener('pointermove', pullTowards);
      banner.removeEventListener('pointerleave', release);
      animation.current = null;
      context.revert();
    };
  }, [reducedMotion]);

  useEffect(() => {
    animation.current?.setPaused(isPaused);
  }, [isPaused]);

  return bannerRef;
}
