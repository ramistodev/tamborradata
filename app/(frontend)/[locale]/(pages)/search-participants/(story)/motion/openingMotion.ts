import gsap from 'gsap';
import type { DotFieldView } from '../utils/drawDotField';
import { countUp, find, fixLines, punch } from './sceneMotion';

type OpeningPhase = (root: HTMLElement, view: DotFieldView, draw: () => void) => gsap.core.Timeline;

/** The dots fill the screen while the total goes up. */
const fill: OpeningPhase = (root, view, draw) => {
  const numbers = find(root, 'number');
  const timeline = gsap
    .timeline()
    .fromTo(
      view,
      { filled: 0, zoom: 0, mine: 0 },
      { filled: 1, duration: 1.5, ease: 'power2.inOut', onUpdate: draw },
      0
    )
    .fromTo(
      find(root, 'enter'),
      { y: 24, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.5, ease: 'power3.out' },
      0.2
    );

  numbers.forEach((element) => timeline.add(countUp(element), 0));
  return timeline.add(punch(numbers), 1.1);
};

/** The camera goes in among the dots, up to the ones of the person. */
const zoom: OpeningPhase = (root, view, draw) => {
  const title = fixLines(find(root, 'second'));

  return gsap
    .timeline({ onComplete: () => title.revert() })
    .set(view, { filled: 1 })
    .to(find(root, 'first'), { autoAlpha: 0, y: -24, duration: 0.3, ease: 'power2.in' }, 0)
    .to(view, { zoom: 1, duration: 1.7, ease: 'power3.inOut', onUpdate: draw }, 0)
    .fromTo(find(root, 'second'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15 }, 1.2)
    .add(punch(title.lines, 0.08), 1.2)
    .to(view, { mine: 1, duration: 0.9, ease: 'power2.out', onUpdate: draw }, 1.6);
};

export const openingMotion = { fill, zoom };
