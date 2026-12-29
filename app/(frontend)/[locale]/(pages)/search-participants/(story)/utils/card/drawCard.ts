import { cardArtTypes } from '@/app/types/api/story.types';
import { drawCrowdCard } from './drawCrowdCard';
import { drawDrumCard } from './drawDrumCard';
import { drawDrumsCard } from './drawDrumsCard';
import { drawDuelCard } from './drawDuelCard';
import { drawFooter } from './drawFooter';
import { drawOrnament } from './drawOrnament';
import { drawPosterCard } from './drawPosterCard';
import { drawSkylineCard } from './drawSkylineCard';
import { drawYearCard } from './drawYearCard';
import type { CardContent, CardFrame } from './types';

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

  drawOrnament(context, art.type, frame);
  drawFooter(context, { type: art.type, address, fonts });
}
