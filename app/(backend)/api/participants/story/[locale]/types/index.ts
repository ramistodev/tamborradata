import 'server-only';
import type { School } from '@/app/types/api/statistics.types';
import type { StoryBody, StoryCard, StoryScene } from '@/app/types/api/story.types';
import type { Locale } from '@/app/types/locale';
import type { PeriodKind } from '@/app/types/period.types';
import type { StatisticCategories } from '@/app/types/statistics';
import type { StoryTranslator } from '../translations';

export interface StoryParams extends StoryBody {
  locale: Locale;
}

/* Database rows */

export interface StoryParticipantRow {
  year: number;
  school: { id: string; canonical_name: string; school_key: string };
  resolution: {
    primary_name: string;
    primary_name_key: string;
    /** The given names, one unit each. */
    name_keys: string[];
    surnames: string[];
    surname_keys: string[];
  };
}

export interface StoryPeriodRow {
  published_run_id: string;
  kind: PeriodKind;
  start_year: number | null;
}

export interface StoryStatisticRow {
  id: string;
  run_id: string;
  category: StatisticCategories;
  statistic_values: { metric_key: string; value_numeric: number | null }[];
}

export interface StoryRankRow {
  statistic_id: string;
  entity_key: string | null;
  entity_label: string | null;
  rank: number;
  value: number;
}

/** Position of a name or a surname among the ones of a school. */
export interface StorySchoolRankRow extends StoryRankRow {
  group_school_id: string;
}

export interface StorySchoolSizeRow {
  statistic_id: string;
  school_id: string;
  value: number;
  school: { canonical_name: string };
}

/* Story data */

export interface Surname {
  key: string;
  label: string;
}

export interface Person {
  name: string;
  nameKey: string;
  surnames: Surname[];
  schoolId: string;
  school: School;
  years: number[];
}

/** Published statistics of an edition, or of all of them together (`year` is `null`). */
export interface PublishedStatistics {
  year: number | null;
  /** Participations in the lists. */
  participants: number;
  /** Participations whose name could be resolved: the denominator the published shares use. */
  resolvedNames: number;
  distinctNames: number;
  distinctSurnames: number;
  statisticIds: Map<StatisticCategories, string>;
}

/** How often something appears and its published position. */
export interface Standing {
  count: number;
  rank: number;
}

export interface NameEdition {
  year: number;
  participants: number;
  isPartial: boolean;
  isMine: boolean;
  /** Zero when the edition has data and the name is not in it. */
  count: number;
  /** Percentage of the resolved names of the edition. */
  share: number;
  rank: number | null;
}

export interface SchoolEdition {
  year: number;
  participants: number;
  sameName: Standing;
}

/** Participants of a school in an edition. */
export interface SchoolSize {
  year: number;
  participants: number;
}

/** A name or a surname in one school, with every edition together. */
export interface SchoolPresence {
  schoolId: string;
  schoolName: string;
  count: number;
  rank: number | null;
  /** Editions it appears in, out of the ones the school has data for. */
  editions: number;
  totalEditions: number;
}

/** In every edition together. */
export interface SurnameTotal extends Surname {
  count: number;
  rank: number | null;
  /** One for each of the `editions` of the story, in the same order. */
  editionCounts: number[];
  /** Every school, also the ones without the surname. */
  schools: SchoolPresence[];
}

export interface StoryContext {
  person: Person;
  locale: Locale;
  /** The name in every edition together. */
  nameTotal: Standing;
  distinctNames: number;
  distinctSurnames: number;
  /** Every edition with data, from the oldest to the latest. */
  editions: NameEdition[];
  /** The edition the position questions are about, one of the person's. */
  focus: NameEdition;
  /** Published ranking around the name in the focus edition. */
  nameRanking: StoryRankRow[];
  /** Every school, also the ones without the name. */
  nameSchools: SchoolPresence[];
  /** Names around this one in the person's school, with every edition together. */
  schoolNameRanking: StoryRankRow[];
  schoolEditions: SchoolEdition[];
  /** Participants of the person's school in each edition with data for it. */
  schoolHistory: SchoolSize[];
  /** The schools of the focus edition, from the biggest to the smallest. */
  focusSchools: StoryRankRow[];
  /** With a rare name or rare surnames, the story needs something more. */
  hasLittleToTell: boolean;
  /** Initials of the names in the focus edition. Empty unless the name is a rare one. */
  nameInitials: StoryRankRow[];
  /** The same for the surnames. */
  surnameInitials: StoryRankRow[];
  /** From the most to the least common. Empty when the split between them is not reliable. */
  surnames: SurnameTotal[];
  /** Surnames around the most common one, with every edition together. */
  surnameRanking: StoryRankRow[];
  /** The same in the person's school, around the most common one there. */
  schoolSurnameRanking: StoryRankRow[];
  /** The cards cannot have what is needed to find the person. */
  isAnonymous: boolean;
  random: Random;
  t: StoryTranslator;
}

/** Same contract as `Math.random`, injected so a story can be reproduced. */
export type Random = () => number;

/**
 * A topic of the story: an optional question and the scenes that tell its answer. The scenes make
 * sense on their own, because the question may be left out.
 */
export interface StoryChapter {
  question: StoryScene | null;
  scenes: StoryScene[];
}

export const storyTopics = {
  name: 'name',
  surnames: 'surnames',
  school: 'school',
} as const;

export type StoryTopic = (typeof storyTopics)[keyof typeof storyTopics];

/** Something of the person that most people cannot say. */
export interface Trait {
  topic: StoryTopic;
  /** Told before the rest of its topic, which goes first in the story. */
  isStriking: boolean;
  scene: StoryScene;
}

/** Returns `null` when the data of the person cannot tell the card. */
export type CardBuilder = (context: StoryContext) => StoryCard | null;

/** Returns `null` when the data of the person cannot tell the chapter. */
export type ChapterBuilder = (context: StoryContext) => StoryChapter | null;
