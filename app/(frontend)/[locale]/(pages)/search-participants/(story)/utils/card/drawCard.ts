import { cardArtTypes, type CardArtType } from '@/app/types/api/story.types';
import { CARD_WIDTH, cardColors, FOOTER_Y, MARGIN } from './constants';
import { drawCrowdCard } from './drawCrowdCard';
import { drawDrumCard } from './drawDrumCard';
import { drawDrumsCard } from './drawDrumsCard';
import { drawDuelCard } from './drawDuelCard';
import { drawPosterCard } from './drawPosterCard';
import { drawSkylineCard } from './drawSkylineCard';
import { drawYearCard } from './drawYearCard';
import { setTextFont, setTitleFont } from './text';
import type { CardContent, CardFrame } from './types';

/** Colour of the signature over the background of each card. */
const footerColors: Record<CardArtType, string> = {
  [cardArtTypes.drum]: cardColors.white,
  [cardArtTypes.skyline]: cardColors.white,
  [cardArtTypes.drums]: cardColors.navy,
  [cardArtTypes.duel]: cardColors.white,
  [cardArtTypes.year]: cardColors.navy,
  [cardArtTypes.crowd]: cardColors.navy,
  [cardArtTypes.poster]: cardColors.navy,
};

/** One instant of a card. */
export function drawCard(
  context: CanvasRenderingContext2D,
  content: CardContent,
  frame: CardFrame
) {
  const { art, fonts, address } = content;

  context.textAlign = 'left';
  context.textBaseline = 'alphabetic';

  switch (art.type) {
    case cardArtTypes.drum:
      drawDrumCard({ context, content, art, frame });
      break;
    case cardArtTypes.skyline:
      drawSkylineCard({ context, content, art, frame });
      break;
    case cardArtTypes.drums:
      drawDrumsCard({ context, content, art, frame });
      break;
    case cardArtTypes.year:
      drawYearCard({ context, content, art, frame });
      break;
    case cardArtTypes.duel:
      drawDuelCard({ context, content, art, frame });
      break;
    case cardArtTypes.crowd:
      drawCrowdCard({ context, content, art, frame });
      break;
    case cardArtTypes.poster:
      drawPosterCard({ context, content, art, frame });
      break;
  }

  context.fillStyle = footerColors[art.type];
  context.textAlign = 'left';
  setTitleFont(context, 42, fonts.title);
  context.fillText('Tamborradata', MARGIN, FOOTER_Y);
  context.textAlign = 'right';
  setTextFont(context, 36, fonts.text);
  context.fillText(address, CARD_WIDTH - MARGIN, FOOTER_Y);
  context.textAlign = 'left';
}
