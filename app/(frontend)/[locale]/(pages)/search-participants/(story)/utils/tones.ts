import type { CSSProperties } from 'react';
import { storyContentTypes, type StoryContentType } from '@/app/types/api/story.types';
import { fieldColors } from './drawDotField';

export const tones = {
  base: 'base',
  accent: 'accent',
} as const;

export type Tone = (typeof tones)[keyof typeof tones];

/** Keeps the page colours under other names, so a tone can swap them without a circular reference. */
export const storyColors = {
  '--story-bg': 'var(--bg)',
  '--story-accent': 'var(--accent)',
  '--story-text': 'var(--text)',
} as CSSProperties;

/** Always at night, with any theme: the dots of the opening are the light. */
export const nightColors = {
  '--bg': fieldColors.background,
  '--text': '#ffffff',
  '--accent': '#4d8cff',
} as CSSProperties;

const mixBg = (percentage: number) =>
  `color-mix(in srgb, var(--story-bg) ${percentage}%, var(--story-accent))`;

/** A tone redefines the design tokens, so everything inside it keeps using the usual classes. */
export const toneStyles: Record<Tone, CSSProperties> = {
  [tones.base]: {},
  [tones.accent]: {
    '--bg': 'var(--story-accent)',
    '--accent': 'var(--story-bg)',
    '--text': 'var(--story-bg)',
    '--text-secondary': mixBg(90),
    '--text-tertiary': mixBg(82),
    '--border': mixBg(35),
    '--border-strong': mixBg(60),
    '--card-bg': mixBg(10),
    '--bg-hover': mixBg(20),
  } as CSSProperties,
};

export const toneBackgrounds: Record<Tone, string> = {
  [tones.base]: 'var(--story-bg)',
  [tones.accent]: 'var(--story-accent)',
};

/** Without content it is the last screen, the one with the card. */
export function getTone(type: StoryContentType | undefined): Tone {
  return type === storyContentTypes.message || type === storyContentTypes.question
    ? tones.accent
    : tones.base;
}
