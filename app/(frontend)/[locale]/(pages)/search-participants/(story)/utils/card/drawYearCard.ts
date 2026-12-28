import type { YearArt } from '@/app/types/api/story.types';
import { CARD_HEIGHT, CARD_WIDTH, cardColors, CONTENT_WIDTH, MARGIN, TURN } from './constants';
import { drawFacts } from './drawFacts';
import { getYearDots } from './getYearDots';
import { drawNote, drawTitle } from './text';
import { easeOut, phase, spring } from './timing';
import type { CardPainting } from './types';

const TOP = 110;

/** The year of an edition written with everyone in it, and the ones with the name in yellow. */
export function drawYearCard({ context, content, art, frame }: CardPainting<YearArt>) {
  const { headline, note, facts, fonts } = content;
  const { progress, beat } = frame;
  const { positions, step } = getYearDots(art, fonts.title);
  const { highlighted } = art;
  // Spread through the year. Their place means nothing
  const chosen = new Set(
    Array.from({ length: highlighted }, (_, index) =>
      Math.floor(((index + 0.5) / highlighted) * positions.length)
    )
  );

  context.fillStyle = cardColors.light;
  context.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  /** All of them in a single path: there are thousands. */
  const drawDots = (isChosen: boolean, color: string, radius: number, window: [number, number]) => {
    context.fillStyle = color;
    context.beginPath();
    positions.forEach(({ x, y }, index) => {
      if (chosen.has(index) !== isChosen) return;
      const start = window[0] + (index / positions.length) * (window[1] - window[0]);
      const size = Math.max(0, radius * spring(phase(progress, start, start + 0.15)));
      if (size === 0) return;
      context.moveTo(MARGIN + x + size, TOP + y);
      context.arc(MARGIN + x, TOP + y, size, 0, TURN);
    });
    context.fill();
  };

  const mineRadius = Math.max(step * 0.85, 11) * (1 + beat * 0.3);
  drawDots(false, cardColors.navy, step * 0.42, [0, 0.45]);
  drawDots(true, cardColors.navy, mineRadius + 4, [0.5, 0.75]);
  drawDots(true, cardColors.mine, mineRadius, [0.5, 0.75]);

  context.fillStyle = cardColors.navy;
  const end = drawTitle(context, {
    text: headline,
    x: MARGIN,
    y: 1060,
    width: CONTENT_WIDTH,
    size: 112,
    maxLines: 3,
    family: fonts.title,
    ratio: phase(progress, 0.45, 0.85),
  });
  if (note) {
    drawNote(context, note, {
      x: MARGIN,
      y: end + 20,
      width: CONTENT_WIDTH,
      family: fonts.text,
      ratio: easeOut(phase(progress, 0.75, 1)),
    });
  }
  drawFacts(context, facts, { fonts, color: cardColors.navy, progress });
}
