import gsap from 'gsap';
import type { CardFrame } from '../utils/card/types';

/** Tells the card once and then keeps it alive, with a hit from time to time. */
export function playCard(frame: CardFrame, draw: () => void): gsap.core.Timeline {
  const beats = gsap
    .timeline({ repeat: -1, repeatDelay: 1.6 })
    .to(frame, { beat: 1, duration: 0.09, ease: 'power2.out', onUpdate: draw })
    .to(frame, { beat: 0, duration: 1, ease: 'elastic.out(1, 0.35)', onUpdate: draw });

  return gsap
    .timeline({ paused: true })
    .to(frame, { progress: 1, duration: 2.2, ease: 'none', onUpdate: draw })
    .add(beats);
}
