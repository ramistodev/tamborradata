import {
  storyTopics,
  type ChapterBuilder,
  type StoryChapter,
  type StoryContext,
  type StoryTopic,
  type Trait,
} from '../types';
import { isOnlyMine } from '../lib/rules';
import { nameInitialChapter, schoolSizeChapter, surnameInitialChapter } from './extras.scene';
import { introChapter } from './intro.scene';
import { nameChangeChapter } from './nameChange.scene';
import { nameEvolutionChapter } from './nameEvolution.scene';
import { nameRankChapter } from './nameRank.scene';
import { nameTotalChapter } from './nameTotal.scene';
import { schoolChapter } from './school.scene';
import { schoolsChapter } from './schools.scene';
import { surnamesChapter } from './surnames.scene';
import { findTraits } from './traits';

/** The chapters of each topic, in the order they are told. */
const topicChapters: Record<StoryTopic, ChapterBuilder[]> = {
  [storyTopics.name]: [
    nameTotalChapter,
    nameRankChapter,
    nameChangeChapter,
    nameEvolutionChapter,
    nameInitialChapter,
  ],
  [storyTopics.surnames]: [surnamesChapter, surnameInitialChapter],
  [storyTopics.school]: [schoolChapter, schoolSizeChapter],
};

/**
 * Every chapter of a story. The topic with the most striking trait goes first, so two people with
 * different ones do not see the same story. The rest of schools need the other topics told before.
 */
export function buildChapters(context: StoryContext): StoryChapter[] {
  const traits = findTraits(context);
  const lead = getLead(context, traits);
  const topics = Object.values(storyTopics).sort((a, b) => Number(b === lead) - Number(a === lead));

  const build = (builders: ChapterBuilder[]) =>
    builders.map((buildChapter) => buildChapter(context)).filter((chapter) => chapter !== null);
  const tell = (topic: StoryTopic, isStriking: boolean): StoryChapter[] =>
    traits
      .filter((trait) => trait.topic === topic && trait.isStriking === isStriking)
      .map(({ scene }) => ({ question: null, scenes: [scene] }));

  return [
    ...build([introChapter]),
    ...topics.flatMap((topic) => [
      ...tell(topic, true),
      ...build(topicChapters[topic]),
      ...tell(topic, false),
    ]),
    ...build([schoolsChapter]),
  ];
}

function getLead({ nameTotal, person }: StoryContext, traits: Trait[]): StoryTopic {
  if (isOnlyMine(nameTotal.count, person)) return storyTopics.name;

  return traits.find(({ isStriking }) => isStriking)?.topic ?? storyTopics.name;
}
