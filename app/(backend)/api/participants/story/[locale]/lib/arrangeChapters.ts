import type { StoryScene } from '@/app/types/api/story.types';
import type { Random, StoryChapter } from '../types';
import { sampleRandom } from './random';

/** Enough to play without turning the story into a quiz. */
const MAX_QUESTIONS = 4;

/** The scenes in order. Which questions stay, when there are too many, is random. */
export function arrangeChapters(chapters: StoryChapter[], random: Random): StoryScene[] {
  const withQuestion = chapters.filter(({ question }) => question !== null);
  const asked = new Set(sampleRandom(random, withQuestion, MAX_QUESTIONS));

  return chapters.flatMap((chapter) =>
    chapter.question && asked.has(chapter) ? [chapter.question, ...chapter.scenes] : chapter.scenes
  );
}
