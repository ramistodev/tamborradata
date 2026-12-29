import type { StoryCard } from '@/app/types/api/story.types';
import { siteUrl } from '../../../../../config/constants';
import { spaceGrotesk } from '../../../../../config/fonts';
import { anybody } from '../../story-fonts';
import { loadLogo } from './logo';
import type { CardContent } from './types';

// A canvas cannot read `var()`, and next/font decides the real names of the fonts
const fonts = { title: anybody.style.fontFamily, text: spaceGrotesk.style.fontFamily };

export const buildCardContent = (card: StoryCard): CardContent => ({
  ...card,
  address: new URL(siteUrl).host,
  fonts,
});

/** A canvas does not wait for the fonts nor the logo on its own. */
export const loadCardAssets = () =>
  Promise.allSettled([
    document.fonts.load(`850 48px ${fonts.title}`),
    document.fonts.load(`500 48px ${fonts.text}`),
    document.fonts.load(`700 48px ${fonts.text}`),
    loadLogo(),
  ]);
