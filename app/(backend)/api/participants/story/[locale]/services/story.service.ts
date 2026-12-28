import 'server-only';
import type { StoryResponse } from '@/app/types/api/story.types';
import { arrangeChapters } from '../lib/arrangeChapters';
import { buildCards } from '../cards';
import { chapterBuilders } from '../scenes';
import type { Random, StoryParams } from '../types';
import { loadStoryContext } from './loadStoryContext';

/** `random` decides which questions are asked and how, so every visit can be different. */
export async function storyService(
  params: StoryParams,
  random: Random = Math.random
): Promise<StoryResponse> {
  const context = await loadStoryContext(params, random);
  const chapters = chapterBuilders
    .map((buildChapter) => buildChapter(context))
    .filter((chapter) => chapter !== null);

  const { name, surnames, school, years } = context.person;

  return {
    person: { name, surnames: surnames.map(({ label }) => label), school, years },
    scenes: arrangeChapters(chapters, random),
    cards: buildCards(context),
  };
}
