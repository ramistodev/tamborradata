import gsap from 'gsap';

const HIDDEN = 'circle(0% at 50% 100%)';
const COVERING = 'circle(150% at 50% 100%)';

export const resetWave = (wave: HTMLElement) => gsap.set(wave, { clipPath: HIDDEN });

/** Beats the drum and covers the scene with a wave of the next background. */
export function leaveScene(
  drum: HTMLElement,
  wave: HTMLElement,
  background: string,
  onCovered: () => void
): gsap.core.Timeline {
  const sticks = drum.querySelectorAll('[data-stick]');

  return gsap
    .timeline()
    .set(wave, { background, clipPath: HIDDEN })
    .to(sticks, {
      rotation: (index) => (index === 0 ? 24 : -24),
      duration: 0.09,
      ease: 'power2.in',
    })
    .to(drum, { scale: 0.93, duration: 0.07 }, '>-0.02')
    .to(wave, { clipPath: COVERING, duration: 0.55, ease: 'power2.inOut' }, '<')
    .to(sticks, { rotation: 0, duration: 0.3, ease: 'back.out(2)' }, '<')
    .to(drum, { scale: 1, duration: 0.35, ease: 'elastic.out(1, 0.5)' }, '<0.05')
    .call(onCovered, undefined, '>');
}
