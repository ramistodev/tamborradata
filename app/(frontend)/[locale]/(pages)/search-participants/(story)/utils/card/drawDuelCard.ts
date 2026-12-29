import type { Continuation, DuelArt, DuelSide } from '@/app/types/api/story.types';
import {
  CARD_HEIGHT,
  CARD_WIDTH,
  cardColors,
  CENTER_X,
  CONTENT_WIDTH,
  MARGIN,
  TURN,
} from './constants';
import { drawFacts } from './drawFacts';
import { drawSignature } from './drawSignature';
import { getEdgeAlpha } from './edges';
import { fillCircle } from './shapes';
import { fitTitle, revealLine, setTextFont } from './text';
import { phase, spring, staggered } from './timing';
import type { CardPainting } from './types';

const BAND_HEIGHT = 180;
const NAME_SIZE = 190;

interface SideLayout {
  /** Edge of the band the bars grow from. */
  base: number;
  /** -1 when they grow up and 1 when they grow down. */
  direction: 1 | -1;
  /** Room for the bars. */
  height: number;
  nameY: number;
  detailY: number;
  text: string;
  bar: string;
  background: string;
}

/** The surnames face to face, with their editions growing from the band of the person between them. */
export function drawDuelCard({ context, content, art, frame }: CardPainting<DuelArt>) {
  const { signature, headline, facts, fonts } = content;
  const { progress } = frame;
  const isAlone = art.sides.length === 1;
  const bandY = isAlone ? 1300 : 990;
  const max = Math.max(1, ...art.sides.flatMap(({ points }) => points ?? []).map((p) => p.value));

  const layouts: SideLayout[] = [
    {
      base: bandY,
      direction: -1,
      height: bandY - 750,
      nameY: 548,
      detailY: 616,
      text: cardColors.navy,
      bar: cardColors.blue,
      background: cardColors.sky,
    },
    {
      base: bandY + BAND_HEIGHT,
      direction: 1,
      height: 220,
      nameY: 1550,
      detailY: 1618,
      text: cardColors.white,
      bar: cardColors.light,
      background: cardColors.navy,
    },
  ];

  context.fillStyle = cardColors.navy;
  context.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);
  context.fillStyle = cardColors.sky;
  context.fillRect(0, 0, CARD_WIDTH, bandY);

  art.sides.forEach((side, index) => {
    const layout = layouts[index];
    if (side.points) drawBars(context, side.points, layout, max, art, frame);
    else drawDrums(context, side.count, layout, frame);
    drawName(context, side, layout, fonts, progress);
  });

  drawSignature(context, signature, { fonts, color: cardColors.navy, progress });

  context.fillStyle = cardColors.mine;
  context.fillRect(0, bandY, CARD_WIDTH * phase(progress, 0, 0.25), BAND_HEIGHT);
  context.fillStyle = cardColors.navy;
  context.textAlign = 'center';
  const size = fitTitle(context, headline, 92, fonts.title, CONTENT_WIDTH);
  const middle = bandY + BAND_HEIGHT / 2 + size * 0.34;
  revealLine(context, headline, CENTER_X, middle, size, phase(progress, 0.1, 0.4));
  context.textAlign = 'left';
  drawFacts(context, facts, { fonts, color: cardColors.white, progress });
}

function drawName(
  context: CanvasRenderingContext2D,
  { label, detail, best, mine }: DuelSide,
  { nameY, detailY, text }: SideLayout,
  fonts: { title: string; text: string },
  progress: number
) {
  context.fillStyle = text;
  const size = fitTitle(context, label, NAME_SIZE, fonts.title, CONTENT_WIDTH);
  revealLine(context, label, MARGIN, nameY, size, phase(progress, 0.05, 0.4));
  setTextFont(context, 46, fonts.text, 700);
  revealLine(context, detail, MARGIN, detailY, 46, phase(progress, 0.3, 0.6));
  setTextFont(context, 40, fonts.text);
  [best, mine]
    .filter((line) => line !== null)
    .forEach((line, index) =>
      revealLine(
        context,
        line,
        MARGIN,
        detailY + 56 + index * 54,
        40,
        phase(progress, 0.4 + index * 0.1, 0.7 + index * 0.1)
      )
    );
}

function drawBars(
  context: CanvasRenderingContext2D,
  points: NonNullable<DuelSide['points']>,
  { base, direction, height, bar }: SideLayout,
  max: number,
  continuation: Continuation,
  { progress, beat }: { progress: number; beat: number }
) {
  const step = CONTENT_WIDTH / points.length;
  const width = step * 0.66;

  points.forEach(({ value, isPartial, mine }, index) => {
    const ratio = spring(staggered(progress, [0.2, 0.8], index, points.length));
    // The hit goes through the bars as a wave
    const wave = 1 + beat * 0.07 * Math.sin((index / points.length) * TURN);
    const length = Math.max(0, (value / max) * height * ratio * wave);
    const x = MARGIN + index * step + (step - width) / 2;
    const y = direction === 1 ? base : base - length;
    const radius = Math.min(length, width / 2);

    context.save();
    context.globalAlpha = (isPartial ? 0.45 : 1) * getEdgeAlpha(index, points.length, continuation);
    context.fillStyle = mine ? cardColors.mine : bar;
    context.beginPath();
    context.roundRect(
      x,
      y,
      width,
      length,
      direction === 1 ? [0, 0, radius, radius] : [radius, radius, 0, 0]
    );
    context.fill();
    context.restore();
  });
}

/** One drum for each time a rare surname was heard. */
function drawDrums(
  context: CanvasRenderingContext2D,
  count: number,
  { base, direction, height, bar, background }: SideLayout,
  { progress, beat }: { progress: number; beat: number }
) {
  const columns = Math.min(count, count > 5 ? 5 : count);
  const rows = Math.ceil(count / columns);
  const step = Math.min(CONTENT_WIDTH / columns, height / rows, 320);
  const middle = base + (direction * height) / 2;

  for (let index = 0; index < count; index++) {
    const row = Math.floor(index / columns);
    const inRow = Math.min(columns, count - row * columns);
    const x = CENTER_X + ((index % columns) - (inRow - 1) / 2) * step;
    const y = middle + (row - (rows - 1) / 2) * step;
    const radius = step * 0.42 * spring(staggered(progress, [0.2, 0.8], index, count));
    fillCircle(context, x, y, radius * (1 + beat * 0.06), bar);
    fillCircle(context, x, y, radius * 0.82, background);
    fillCircle(context, x, y, radius * 0.72 * (1 - beat * 0.08), bar);
  }
}
