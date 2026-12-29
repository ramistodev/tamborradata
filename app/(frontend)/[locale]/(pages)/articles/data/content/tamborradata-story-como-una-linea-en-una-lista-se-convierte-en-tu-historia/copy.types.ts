import type { Formatter } from '../shared/format';

type Text = (f: Formatter) => string;

export type StoryKind = 'heading' | 'text' | 'highlight';

export interface StoryItem {
  kind: StoryKind;
  text: Text;
}

export interface ArticleCopy {
  story: StoryItem[];
  /** The button to the participant search. */
  action: string;
  data: {
    heading: string;
    name: { lede: Text; label: string };
    steps: { lede: string; items: { title: string; description: string }[] };
    answers: { lede: string; items: string[] };
    scenes: { lede: Text };
    rare: { lede: Text; columns: string[]; all: string; uniqueName: string; everything: string };
    ties: { lede: Text; times: (count: number) => string; names: (count: number) => string };
  };
  used: { heading: string; blocks: Text[] };
}
