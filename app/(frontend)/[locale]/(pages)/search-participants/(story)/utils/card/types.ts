import type { CardArt, StoryCard } from '@/app/types/api/story.types';

export interface CardFonts {
  title: string;
  text: string;
}

export interface CardFrame {
  /** How much of the card has been told, from 0 to 1. */
  progress: number;
  /** Strength of the last hit on the drum. It goes past 0 when it bounces. */
  beat: number;
}

export interface CardContent extends StoryCard {
  address: string;
  fonts: CardFonts;
}

/** What a card needs to draw itself, with its own kind of drawing. */
export interface CardPainting<Art extends CardArt> {
  context: CanvasRenderingContext2D;
  content: CardContent;
  art: Art;
  frame: CardFrame;
}

/** The card as it is downloaded. */
export const FINAL_FRAME: CardFrame = { progress: 1, beat: 0 };
