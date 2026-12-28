import type { ChapterBuilder } from '../types';
import { introChapter } from './intro.scene';
import { nameChangeChapter } from './nameChange.scene';
import { nameEvolutionChapter } from './nameEvolution.scene';
import { nameRankChapter } from './nameRank.scene';
import { nameTotalChapter } from './nameTotal.scene';
import { schoolChapter } from './school.scene';
import { schoolsChapter } from './schools.scene';
import { surnamesChapter } from './surnames.scene';

/** Every chapter a story can have, in the order they are told: name, surnames, school, schools. */
export const chapterBuilders: ChapterBuilder[] = [
  introChapter,
  nameTotalChapter,
  nameRankChapter,
  nameChangeChapter,
  nameEvolutionChapter,
  surnamesChapter,
  schoolChapter,
  schoolsChapter,
];
