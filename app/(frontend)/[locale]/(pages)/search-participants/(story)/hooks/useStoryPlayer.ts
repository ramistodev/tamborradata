import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { storyContentTypes, type StoryResponse } from '@/app/types/api/story.types';
import { usePrefersReducedMotion } from '../../../../hooks/usePrefersReducedMotion';
import { leaveScene, resetWave } from '../motion/leaveScene';
import { cardMotion, isTelling, sceneMotion } from '../motion/sceneMotion';
import { readAnswers, saveAnswers, type StoryAnswers } from '../utils/storedAnswers';
import { getTone, toneBackgrounds } from '../utils/tones';

/** The data starts before the title is completely still, so the scene does not feel slow. */
const REVEAL_AT = 0.5;

/** Time to read if the answer was right before the story goes on by itself. */
const AUTO_NEXT_DELAY = 3000;

/**
 * Moves through the scenes and the card after them. Going forward during an animation finishes it
 * first, so nobody misses the data; the next time it moves on. A question waits for its answer and then
 * goes on by itself.
 */
export function useStoryPlayer({ person, scenes }: Pick<StoryResponse, 'person' | 'scenes'>) {
  const reducedMotion = usePrefersReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const waveRef = useRef<HTMLDivElement>(null);
  const drumRef = useRef<HTMLButtonElement>(null);
  const running = useRef<gsap.core.Timeline | null>(null);
  const leaving = useRef<gsap.core.Timeline | null>(null);
  const autoNext = useRef<number | undefined>(undefined);
  const [index, setIndex] = useState(0);
  const [target, setTarget] = useState(0);
  const [answers, setAnswers] = useState<StoryAnswers>(() => readAnswers(person, scenes));

  const scene = scenes.at(index);
  const type = scene?.content.type;
  const given = scene && answers[scene.id];
  const answer = given?.value;

  // Enter and, unless it has to wait for an answer, reveal
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    leaving.current?.kill();
    leaving.current = null;
    if (waveRef.current) resetWave(waveRef.current);
    if (reducedMotion) return;

    const { enter, reveal } = type ? sceneMotion[type] : cardMotion;
    const context = gsap.context(() => {
      const timeline = gsap.timeline().add(enter(stage));
      if (type !== storyContentTypes.question) timeline.add(reveal(stage), REVEAL_AT);
      running.current = timeline;
    }, stage);

    return () => context.revert();
  }, [index, type, reducedMotion]);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage || answer === undefined || reducedMotion) return;

    running.current?.progress(1);
    const context = gsap.context(() => {
      running.current = sceneMotion.question.reveal(stage);
    }, stage);

    return () => context.revert();
  }, [index, answer, reducedMotion]);

  useEffect(
    () => () => {
      leaving.current?.kill();
      window.clearTimeout(autoNext.current);
    },
    []
  );

  function goTo(nextIndex: number) {
    window.clearTimeout(autoNext.current);
    if (leaving.current || nextIndex < 0 || nextIndex > scenes.length) return;
    setTarget(nextIndex);

    if (reducedMotion || !drumRef.current || !waveRef.current) {
      setIndex(nextIndex);
      return;
    }

    running.current?.progress(1);
    const background = toneBackgrounds[getTone(scenes.at(nextIndex)?.content.type)];
    leaving.current = leaveScene(drumRef.current, waveRef.current, background, () =>
      setIndex(nextIndex)
    );
  }

  function next() {
    if (isTelling(running.current)) running.current?.progress(1);
    else goTo(index + 1);
  }

  function answerQuestion(value: string, drawing?: number[]) {
    if (!scene || answer !== undefined) return;

    const nextAnswers = { ...answers, [scene.id]: { value, drawing } };
    setAnswers(nextAnswers);
    saveAnswers(person, scenes, nextAnswers);
    // Only after answering: who comes back to the question stays in it
    autoNext.current = window.setTimeout(() => goTo(index + 1), AUTO_NEXT_DELAY);
  }

  /** As if nobody had played it. */
  function restart() {
    if (leaving.current) return;
    setAnswers({});
    saveAnswers(person, scenes, {});
    goTo(0);
  }

  return {
    stageRef,
    waveRef,
    drumRef,
    index,
    scene,
    tone: getTone(type),
    /** Tone of the scene that is coming, for what stays over the wave. */
    nextTone: getTone(scenes.at(target)?.content.type),
    answer,
    drawing: given?.drawing,
    next,
    back: () => goTo(index - 1),
    restart,
    answerQuestion,
  };
}
