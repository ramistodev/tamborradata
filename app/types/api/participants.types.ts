import { School } from './statistics.types';

/** Shared by the search form and the API, so what the form allows is what the API accepts. */
export const MAX_PARTICIPANT_LENGTH = 120;
export const MIN_PARTICIPANT_WORDS = 3;

export interface ParticipantsBody {
  participant: string;
  schoolKey: string;
}

export const matchTypes = {
  exact: 'exact',
  compatible: 'compatible',
  incompatible: 'incompatible',
} as const;

export type MatchType = (typeof matchTypes)[keyof typeof matchTypes];

export interface ParticipantsResponse {
  matchType: MatchType;
  name: string;
  nameKey: string;
  school: School;
  participations: Participation[];
  story: StoryLink;
}

/** What the story of a record tells, which can be more than the record. */
export interface StoryLink {
  /** Every spelling of the person in it, the one of the record first. */
  nameKeys: string[];
  /** Editions of all of them, from the oldest to the latest. */
  years: number[];
  possible: PossibleMatch | null;
}

/** Editions without the second surname that may be of the same person. Only they can know. */
export interface PossibleMatch {
  name: string;
  nameKey: string;
  years: number[];
}

export interface Participation {
  url: string | null;
  year: number;
}
