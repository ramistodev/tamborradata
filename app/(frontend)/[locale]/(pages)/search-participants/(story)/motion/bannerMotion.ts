import gsap from 'gsap';
import { find, punch } from './sceneMotion';

export interface BannerAnimation {
  setVisible: (isVisible: boolean) => void;
  setPaused: (isPaused: boolean) => void;
  /** Stretches the sticks next to the mouse. */
  pullTowards: (event: PointerEvent) => void;
  release: () => void;
}

const PULL = 26;

/** The drum enters, and then it is hit twice from time to time. */
export function animateBanner(banner: HTMLElement): BannerAnimation {
  const [drum] = find(banner, 'drum');
  const [skin] = find(banner, 'skin');
  const sticks = find(banner, 'stick');
  const mine = find(banner, 'mine');
  const rings = find(banner, 'ring');
  const lines = find(banner, 'line');
  const pulls = find(banner, 'pull').map((stick) =>
    gsap.quickTo(stick, 'y', { duration: 0.45, ease: 'power3.out' })
  );

  const spread = (ring: HTMLElement, opacity: number) =>
    gsap.fromTo(
      ring,
      { attr: { r: 100 }, opacity, strokeWidth: 20 },
      { attr: { r: 520 }, opacity: 0, strokeWidth: 2, duration: 1.6, ease: 'power1.out' }
    );

  const hit = (index: number) =>
    gsap
      .timeline()
      .fromTo(
        skin,
        { scale: 0.9, svgOrigin: '0 0' },
        { scale: 1, duration: 0.7, ease: 'elastic.out(1.2, 0.35)' },
        0
      )
      .add(spread(rings[index], 0.8), 0)
      .to(sticks, { y: -7, duration: 0.09, ease: 'power2.out' }, 0)
      .to(sticks, { y: 0, duration: 0.8, ease: 'elastic.out(1, 0.3)' }, 0.09)
      .add(punch(lines[index]), 0);

  const jump = () =>
    gsap
      .timeline()
      .to(mine, { y: -22, duration: 0.12, ease: 'power3.out', stagger: 0.12 })
      .to(mine, { y: 0, duration: 1, ease: 'elastic.out(1, 0.3)', stagger: 0.12 }, 0.12);

  const beats = gsap
    .timeline({ paused: true, repeat: -1, repeatDelay: 1.5 })
    .add(hit(0), 0)
    .add(hit(1), 0.42)
    .add(jump(), 1.5);

  const intro = gsap
    .timeline({ paused: true })
    .fromTo(
      drum,
      { scale: 0, rotation: -50, svgOrigin: '0 0' },
      { scale: 1, rotation: 0, duration: 1.1, ease: 'elastic.out(1, 0.55)' }
    )
    .fromTo(
      sticks,
      { y: 95 },
      { y: 0, duration: 0.9, stagger: 0.035, ease: 'elastic.out(1.1, 0.45)' },
      0.3
    )
    .fromTo(
      lines,
      { yPercent: 110 },
      { yPercent: 0, duration: 0.6, stagger: 0.12, ease: 'power4.out' },
      0.35
    )
    .add(spread(rings[2], 0.9), 0.25)
    .from(find(banner, 'text'), { autoAlpha: 0, duration: 0.5 }, 0.9)
    .eventCallback('onComplete', () => update());

  let isVisible = false;
  let isPaused = false;

  function update() {
    const current = intro.progress() < 1 ? intro : beats;
    if (isVisible && !isPaused) current.play();
    else current.pause();
  }

  return {
    setVisible: (value) => {
      isVisible = value;
      update();
    },
    setPaused: (value) => {
      isPaused = value;
      update();
    },
    pullTowards: ({ pointerType, clientX, clientY }) => {
      if (pointerType !== 'mouse') return;
      const { left, top, width, height } = drum.getBoundingClientRect();
      const mouse = Math.atan2(clientX - left - width / 2, top + height / 2 - clientY);

      pulls.forEach((pull, index) => {
        const angle = Math.abs(mouse - (index / pulls.length) * 2 * Math.PI) % (2 * Math.PI);
        const distance = Math.min(angle, 2 * Math.PI - angle);
        pull(-PULL * Math.exp(-3 * distance ** 2));
      });
    },
    release: () => pulls.forEach((pull) => pull(0)),
  };
}
