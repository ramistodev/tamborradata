import type { YearArt } from '@/app/types/api/story.types';
import { CARD_HEIGHT, CARD_WIDTH, cardColors, CONTENT_WIDTH, MARGIN, TURN } from './constants';
import { drawFacts } from './drawFacts';
import { drawSignature } from './drawSignature';
import { getYearDots } from './getYearDots';
import { drawNote, drawTitle } from './text';
import { easeOut, phase, spring } from './timing';
import type { CardPainting } from './types';

const TOP = 262;
/** The digits leave room for the signature. */
const SCALE = 0.85;
const LEFT = MARGIN + (CONTENT_WIDTH * (1 - SCALE)) / 2;

/** Spread through all the places. Which ones they are means nothing. */
const spread = (count: number, places: number[]): number[] =>
  Array.from(
    { length: Math.min(count, places.length) },
    (_, index) => places[Math.floor(((index + 0.5) / count) * places.length)]
  );

/** The year of an edition written with everyone in it, with the person's school among them. */
export function drawYearCard({ context, content, art, frame }: CardPainting<YearArt>) {
  const { signature, headline, note, facts, fonts } = content;
  const { progress, beat } = frame;
  const { positions, step } = getYearDots(art, fonts.title);
  const school = spread(art.school, [...positions.keys()]);
  const sameName = new Set(spread(art.highlighted, school));
  const mates = new Set(school.filter((place) => !sameName.has(place)));
  const rest = new Set([...positions.keys()].filter((place) => !mates.has(place)));

  context.fillStyle = cardColors.light;
  context.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  /** All of them in a single path: there are thousands. */
  const drawDots = (
    places: Set<number>,
    color: string,
    radius: number,
    window: [number, number]
  ) => {
    context.fillStyle = color;
    context.beginPath();
    positions.forEach(({ x, y }, index) => {
      if (!places.has(index)) return;
      const start = window[0] + (index / positions.length) * (window[1] - window[0]);
      const size = Math.max(0, radius * spring(phase(progress, start, start + 0.15)));
      if (size === 0) return;
      context.moveTo(LEFT + x * SCALE + size, TOP + y * SCALE);
      context.arc(LEFT + x * SCALE, TOP + y * SCALE, size, 0, TURN);
    });
    context.fill();
  };

  const dot = step * SCALE;
  const mineRadius = Math.max(dot * 1.3, 15) * (1 + beat * 0.3);
  drawDots(rest, cardColors.navy, dot * 0.42, [0, 0.4]);
  drawDots(mates, cardColors.white, Math.max(dot * 0.7, 6), [0.35, 0.65]);
  drawDots(sameName, cardColors.navy, mineRadius + 5, [0.6, 0.8]);
  drawDots(sameName, cardColors.mine, mineRadius, [0.6, 0.8]);

  drawSignature(context, signature, { fonts, color: cardColors.navy, progress });

  context.fillStyle = cardColors.navy;
  const end = drawTitle(context, {
    text: headline,
    x: MARGIN,
    y: 1040,
    width: CONTENT_WIDTH,
    size: 96,
    maxLines: 4,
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
