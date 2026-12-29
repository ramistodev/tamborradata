import type { School } from './statistics.types';

export const storyContentTypes = {
  message: 'message',
  figure: 'figure',
  chart: 'chart',
  ranking: 'ranking',
  dots: 'dots',
  groups: 'groups',
  editions: 'editions',
  question: 'question',
} as const;

export type StoryContentType = (typeof storyContentTypes)[keyof typeof storyContentTypes];

export const questionInputTypes = {
  range: 'range',
  options: 'options',
  versus: 'versus',
  timeline: 'timeline',
  taps: 'taps',
  draw: 'draw',
} as const;

export type QuestionInputType = (typeof questionInputTypes)[keyof typeof questionInputTypes];

export const chartVariants = {
  line: 'line',
  bars: 'bars',
} as const;

export type ChartVariant = (typeof chartVariants)[keyof typeof chartVariants];

export const trends = {
  up: 'up',
  down: 'down',
  equal: 'equal',
} as const;

export type Trend = (typeof trends)[keyof typeof trends];

export const editionStatuses = {
  complete: 'complete',
  partial: 'partial',
  noData: 'noData',
} as const;

export type EditionStatus = (typeof editionStatuses)[keyof typeof editionStatuses];

/** What a card is about. */
export const cardIds = {
  name: 'name',
  evolution: 'evolution',
  schools: 'schools',
  surnames: 'surnames',
  edition: 'edition',
  school: 'school',
  complete: 'complete',
} as const;

export type CardId = (typeof cardIds)[keyof typeof cardIds];

/** The drawing of a card, always made out of data. */
export const cardArtTypes = {
  /** A drum from above, with a stick for each edition. */
  drum: 'drum',
  /** The line of a name through the editions, with the ones of the person marked. */
  skyline: 'skyline',
  /** The schools with the name the most times and the person's, each one with its drum. */
  drums: 'drums',
  /** One or two surnames, face to face. */
  duel: 'duel',
  /** A year written with everyone who took part in it, with the person's school marked. */
  year: 'year',
  /** Everyone from the school, on the skin of a drum. */
  crowd: 'crowd',
  /** The whole name over a line with the editions. */
  poster: 'poster',
} as const;

export type CardArtType = (typeof cardArtTypes)[keyof typeof cardArtTypes];

/** Both keys come from the search result the user opens the story from. */
export interface StoryBody {
  nameKey: string;
  schoolKey: string;
  /** The user said that the editions without the second surname are theirs too. */
  includePossible: boolean;
}

/** Every text is already translated; numbers are raw so the client can animate them. */
export interface StoryResponse {
  person: StoryPerson;
  scenes: StoryScene[];
  /** Ready to download, with the whole name, the school and the years on every one. */
  cards: StoryCard[];
  /** The same without what is needed to find the person. The second surname is never there. */
  anonymousCards: StoryCard[];
}

export interface StoryPerson {
  name: string;
  surnames: string[];
  school: School;
  years: number[];
}

export interface StoryScene {
  id: string;
  title: string;
  text: string | null;
  content: StoryContent;
}

export type StoryContent =
  | StoryMessage
  | StoryFigure
  | StoryChart
  | StoryRanking
  | StoryDots
  | StoryGroups
  | StoryEditions
  | StoryQuestion;

export interface StoryMessage {
  type: typeof storyContentTypes.message;
}

export interface StoryFigure {
  type: typeof storyContentTypes.figure;
  value: number;
  /** Value to animate from; `null` when the figure is not a change. */
  previous: number | null;
  trend: Trend | null;
}

/** Whether something shown in part goes on before and after. */
export interface Continuation {
  hasBefore: boolean;
  hasAfter: boolean;
}

export interface StoryChart extends Continuation {
  type: typeof storyContentTypes.chart;
  variant: ChartVariant;
  points: ChartPoint[];
}

export interface ChartPoint {
  label: string;
  /** `null` means there is no data, never zero. */
  value: number | null;
  detail: string | null;
  status: EditionStatus;
  isHighlighted: boolean;
}

export interface StoryRanking extends Continuation {
  type: typeof storyContentTypes.ranking;
  rows: RankingRow[];
}

export interface RankingRow {
  rank: number;
  label: string;
  value: number;
  isMine: boolean;
}

export interface StoryDots {
  type: typeof storyContentTypes.dots;
  total: number;
  highlighted: number;
}

/** A whole split into groups, from the most to the least relevant. */
export interface StoryGroups {
  type: typeof storyContentTypes.groups;
  groups: StoryGroup[];
}

export interface StoryGroup {
  label: string;
  value: number;
}

export interface StoryEditions {
  type: typeof storyContentTypes.editions;
  editions: StoryEdition[];
}

export interface StoryEdition {
  year: number;
  status: EditionStatus;
  isMine: boolean;
}

export interface StoryQuestion {
  type: typeof storyContentTypes.question;
  answer: string;
  feedback: QuestionFeedback;
  input: QuestionInput;
}

export interface QuestionFeedback {
  correct: string;
  /** Only for the questions where an answer can be close to the right one. */
  almost: string | null;
  wrong: string;
}

export type QuestionInput =
  RangeInput | OptionsInput | VersusInput | TimelineInput | TapsInput | DrawInput;

export interface RangeInput {
  type: typeof questionInputTypes.range;
  min: number;
  max: number;
  /** Where the slider waits, never on the answer. */
  start: number;
  /** An answer this close is almost right. */
  margin: number;
}

export interface OptionsInput {
  type: typeof questionInputTypes.options;
  options: QuestionOption[];
}

export interface VersusInput {
  type: typeof questionInputTypes.versus;
  options: [QuestionOption, QuestionOption];
}

export interface QuestionOption {
  value: string;
  label: string;
}

export interface TimelineInput {
  type: typeof questionInputTypes.timeline;
  years: number[];
}

export interface TapsInput {
  type: typeof questionInputTypes.taps;
  max: number;
}

/** The answer is the year of the peak: the drawing is right when its highest point is there. */
export interface DrawInput {
  type: typeof questionInputTypes.draw;
  points: ChartPoint[];
}

export interface StoryCard {
  id: CardId;
  signature: CardSignature;
  headline: string;
  sticker: CardSticker | null;
  facts: CardFact[];
  art: CardArt;
}

/** Whose card it is, at the top of it. */
export interface CardSignature {
  /** The name and the school, or what can be told of them on an anonymous card. */
  parts: string[];
  years: string;
}

export interface CardSticker {
  label: string;
  /** Already formatted. */
  value: string;
}

export interface CardFact {
  label: string;
  /** Already formatted: it can be a year, a percentage or a part of a total. */
  value: string;
}

export type CardArt = DrumArt | SkylineArt | DrumsArt | DuelArt | YearArt | CrowdArt | PosterArt;

export interface DrumArt extends Continuation {
  type: typeof cardArtTypes.drum;
  name: string;
  points: CardPoint[];
}

export interface SkylineArt extends Continuation {
  type: typeof cardArtTypes.skyline;
  points: SkylinePoint[];
}

export interface SkylinePoint {
  year: number;
  /** `null` means there is no data, never zero. */
  value: number | null;
  isPartial: boolean;
  /** One of the person's editions. */
  isMine: boolean;
}

export interface DrumsArt {
  type: typeof cardArtTypes.drums;
  rows: DrumsRow[];
  /** There are more schools than the ones shown. */
  hasAfter: boolean;
}

export interface DrumsRow {
  label: string;
  value: number;
  /** The school of the person. */
  isMine: boolean;
}

export interface DuelArt extends Continuation {
  type: typeof cardArtTypes.duel;
  sides: DuelSide[];
}

export interface DuelSide {
  label: string;
  detail: string;
  /** Its best edition. `null` for a rare one. */
  best: string | null;
  /** In the editions of the person. `null` when the best one already says it. */
  mine: string | null;
  count: number;
  /** `null` when it is so rare that there is a drum for each time instead. */
  points: CardPoint[] | null;
}

export interface YearArt {
  type: typeof cardArtTypes.year;
  year: number;
  total: number;
  /** The ones from the person's school. */
  school: number;
  /** The ones from the school that share the name. */
  highlighted: number;
}

export interface CrowdArt {
  type: typeof cardArtTypes.crowd;
  total: number;
  highlighted: number;
}

export interface PosterArt extends Continuation {
  type: typeof cardArtTypes.poster;
  lines: string[];
  points: CardPoint[];
}

/** An edition with data. */
export interface CardPoint {
  value: number;
  isPartial: boolean;
  /** Year of the edition, only when it is one of the person's. */
  mine: string | null;
}
