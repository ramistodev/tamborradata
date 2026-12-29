import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { storyContentTypes, type StoryContentType } from '@/app/types/api/story.types';
import { GROUPED } from '../utils/groupedNumbers';

gsap.registerPlugin(SplitText);
// Not every scene has all the pieces, and that is fine
gsap.config({ nullTargetWarn: false });

/**
 * Every scene goes through three phases: `enter` places it, `reveal` tells its data and `exit` (see
 * `leaveScene`) takes it away. The components only mark their pieces with `data-*` attributes and
 * always render the final state, so without motion there is nothing to do.
 */
export interface SceneMotion {
  enter: (stage: HTMLElement) => gsap.core.Timeline;
  reveal: (stage: HTMLElement) => gsap.core.Timeline;
}

type Phase = SceneMotion['enter'];

/** By then the data can be read and only the bounces are left, so there is nothing to wait for. */
const TOLD = 0.65;

export const isTelling = (timeline: gsap.core.Timeline | null): boolean =>
  timeline !== null && timeline.isActive() && timeline.progress() < TOLD;

export const find = (stage: HTMLElement, name: string) =>
  gsap.utils.toArray<HTMLElement>(`[data-${name}]`, stage);

const REST = "'wdth' 100, 'wght' 850";
const SQUEEZED = "'wdth' 55, 'wght' 500";

/** The word gets squeezed and springs back, as the skin of a drum. */
export const punch = (targets: gsap.TweenTarget, stagger = 0) =>
  gsap.fromTo(
    targets,
    { fontVariationSettings: SQUEEZED },
    { fontVariationSettings: REST, duration: 0.9, ease: 'elastic.out(1, 0.45)', stagger }
  );

/**
 * Fixes the lines of a title before a `punch`: with the width changing, the words would jump between
 * them. They have to be let go at the end, so the title wraps again when the screen changes.
 */
export function fixLines(titles: HTMLElement[]): SplitText {
  const split = SplitText.create(titles, { type: 'lines' });
  gsap.set(split.lines, { whiteSpace: 'nowrap' });
  return split;
}

const punchTitle: Phase = (stage) => {
  const titles = find(stage, 'title');
  if (titles.length === 0) return gsap.timeline();

  const split = fixLines(titles);
  const { lines } = split;

  return gsap
    .timeline({ onComplete: () => split.revert() })
    .from(lines, { autoAlpha: 0, duration: 0.15, stagger: 0.08 })
    .add(punch(lines, 0.08), 0);
};

const enterScene: Phase = (stage) =>
  gsap
    .timeline()
    .add(punchTitle(stage))
    .from(
      find(stage, 'enter'),
      { y: 36, autoAlpha: 0, duration: 0.55, ease: 'power3.out', stagger: 0.09 },
      0.15
    )
    .from(
      find(stage, 'half'),
      { xPercent: (index) => (index === 0 ? -100 : 100), duration: 0.6, ease: 'power3.out' },
      0
    );

/** Runs a number from `data-from` to the value it already shows. */
export function countUp(element: HTMLElement): gsap.core.Tween {
  const { from = '0', to = '0' } = element.dataset;
  const format = new Intl.NumberFormat(document.documentElement.lang, GROUPED);
  const counter = { value: Number(from) };

  return gsap.to(counter, {
    value: Number(to),
    duration: 1.3,
    ease: 'power2.out',
    onUpdate: () => {
      element.textContent = format.format(Math.round(counter.value));
    },
  });
}

const revealFigure: Phase = (stage) => {
  const timeline = gsap.timeline();
  find(stage, 'number').forEach((element) => timeline.add(countUp(element), 0));
  timeline.add(punch(find(stage, 'punch')), '-=0.35');

  return timeline.from(
    find(stage, 'trend'),
    { scale: 0, autoAlpha: 0, duration: 0.5, ease: 'back.out(2.5)' },
    '-=0.4'
  );
};

const revealChart: Phase = (stage) => {
  const timeline = gsap.timeline();
  const lines = find(stage, 'line');
  const bars = find(stage, 'bar');

  if (lines.length > 0) {
    timeline
      .from(lines, { clipPath: 'inset(0 100% 0 0)', duration: 1.4, ease: 'power2.inOut' })
      .from(
        find(stage, 'point'),
        { scale: 0, duration: 0.35, ease: 'back.out(3)', stagger: 1 / 18 },
        0.2
      )
      .from(find(stage, 'detail'), { autoAlpha: 0, y: 12, duration: 0.4 }, '-=0.2');
  }

  if (bars.length > 0) {
    timeline.from(bars, { scaleX: 0, duration: 1.2, ease: 'power3.out', stagger: 0.15 }, 0);
    find(stage, 'number').forEach((element, index) => timeline.add(countUp(element), index * 0.15));
  }

  return timeline;
};

const revealRanking: Phase = (stage) =>
  gsap
    .timeline()
    .from(find(stage, 'row'), {
      x: -40,
      autoAlpha: 0,
      duration: 0.45,
      ease: 'power3.out',
      stagger: { each: 0.08, from: 'end' },
    })
    .from(
      find(stage, 'bar'),
      { scaleX: 0, duration: 0.7, ease: 'power3.out', stagger: { each: 0.05, from: 'end' } },
      0.2
    )
    .fromTo(
      find(stage, 'mine'),
      { scale: 1 },
      { scale: 1.04, duration: 0.18, yoyo: true, repeat: 1, ease: 'power2.out' }
    )
    .add(punch(find(stage, 'punch')), '<');

const revealDots: Phase = (stage) =>
  gsap
    .timeline()
    .from(find(stage, 'dot'), {
      scale: 0,
      duration: 0.4,
      ease: 'power2.out',
      stagger: { amount: 0.9, from: 'random' },
    })
    .from(
      find(stage, 'mine'),
      {
        scale: 0,
        duration: 0.7,
        ease: 'elastic.out(1, 0.45)',
        stagger: 0.1,
      },
      '-=0.6'
    );

/** Group by group, so each one is read with its colour. */
const revealGroups: Phase = (stage) =>
  gsap
    .timeline()
    .from(find(stage, 'dot'), {
      scale: 0,
      duration: 0.45,
      ease: 'back.out(2.5)',
      stagger: { amount: 1.1 },
    })
    .from(
      find(stage, 'group'),
      { autoAlpha: 0, y: 14, duration: 0.4, ease: 'power3.out', stagger: 0.3 },
      0.2
    );

const revealEditions: Phase = (stage) =>
  gsap
    .timeline()
    .from(find(stage, 'edition'), {
      scale: 0.4,
      autoAlpha: 0,
      duration: 0.35,
      ease: 'power2.out',
      // The same time with any number of editions
      stagger: { amount: 0.65 },
    })
    .from(find(stage, 'mine'), {
      scale: 0,
      duration: 0.6,
      ease: 'elastic.out(1, 0.5)',
      stagger: 0.12,
    });

/** After answering: the solution appears over the scene the question was asked in. */
const revealAnswer: Phase = (stage) =>
  gsap
    .timeline()
    .from(find(stage, 'feedback'), {
      y: 20,
      scale: 0.92,
      autoAlpha: 0,
      duration: 0.45,
      ease: 'back.out(2)',
    })
    .from(
      find(stage, 'solution-line'),
      { clipPath: 'inset(0 100% 0 0)', duration: 1.1, ease: 'power2.inOut' },
      0
    )
    .from(
      find(stage, 'solution'),
      { scale: 0.7, autoAlpha: 0, duration: 0.45, ease: 'back.out(2)' },
      0.1
    );

const nothing: Phase = () => gsap.timeline();

export const sceneMotion: Record<StoryContentType, SceneMotion> = {
  [storyContentTypes.message]: { enter: enterScene, reveal: nothing },
  [storyContentTypes.figure]: { enter: enterScene, reveal: revealFigure },
  [storyContentTypes.chart]: { enter: enterScene, reveal: revealChart },
  [storyContentTypes.ranking]: { enter: enterScene, reveal: revealRanking },
  [storyContentTypes.dots]: { enter: enterScene, reveal: revealDots },
  [storyContentTypes.groups]: { enter: enterScene, reveal: revealGroups },
  [storyContentTypes.editions]: { enter: enterScene, reveal: revealEditions },
  [storyContentTypes.question]: { enter: enterScene, reveal: revealAnswer },
};

/** The last screen has no content of its own. */
export const cardMotion: SceneMotion = { enter: enterScene, reveal: nothing };
