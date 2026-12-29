import type { StoryCard } from '@/app/types/api/story.types';
import { buildCardContent, loadCardAssets } from './cardContent';
import { CARD_HEIGHT, CARD_WIDTH } from './constants';
import { drawCard } from './drawCard';
import { FINAL_FRAME } from './types';

const IMAGE_TYPE = 'image/png';

/** The image of a finished card, in its full size. */
export async function createCardFile(card: StoryCard): Promise<File> {
  await loadCardAssets();

  const canvas = document.createElement('canvas');
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('The browser cannot draw the card');

  drawCard(context, buildCardContent(card), FINAL_FRAME);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, IMAGE_TYPE));
  if (!blob) throw new Error('The browser cannot save the card');

  return new File([blob], `tamborradata-${card.id}.png`, { type: IMAGE_TYPE });
}
