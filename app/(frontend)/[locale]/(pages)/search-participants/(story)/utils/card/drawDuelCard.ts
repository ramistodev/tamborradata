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
import { getEdgeAlpha } from './edges';
import { fillCircle } from './shapes';
import { drawNote, drawTitle, fitTitle, revealLine, setTextFont } from './text';
import { phase, spring, staggered } from './timing';
import type { CardPainting } from './types';

const BAND_HEIGHT = 150;
/** A single surname has the whole sentence in the band, in two lines. */
const ALONE_BAND_HEIGHT = 250;
const ALONE_SIZE = 84;
const NAME_SIZE = 230;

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

/** The surnames face to face, with their editions growing from the band between them. */
export function drawDuelCard({ context, content, art, frame }: CardPainting<DuelArt>) {
  const { headline, note, fonts } = content;
  const { progress } = frame;
  const isAlone = art.sides.length === 1;
  const bandY = isAlone ? 1460 : 890;
  const bandHeight = isAlone ? ALONE_BAND_HEIGHT : BAND_HEIGHT;
  const max = Math.max(1, ...art.sides.flatMap(({ points }) => points ?? []).map((p) => p.value));

  const layouts: SideLayout[] = [
    {
      base: bandY,
      direction: -1,
      height: bandY - 480,
      nameY: 262,
      detailY: 340,
      text: cardColors.navy,
      bar: cardColors.blue,
      background: cardColors.sky,
    },
    {
      base: bandY + bandHeight,
      direction: 1,
      height: 330,
      nameY: 1570,
      detailY: 1642,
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

  context.fillStyle = cardColors.mine;
  context.fillRect(0, bandY, CARD_WIDTH * phase(progress, 0, 0.25), bandHeight);
  context.fillStyle = cardColors.navy;
  context.textAlign = 'center';
  const ratio = phase(progress, 0.65, 0.9);
  if (isAlone) {
    drawTitle(context, {
      text: headline,
      x: CENTER_X,
      y: bandY + bandHeight / 2 - ALONE_SIZE,
      width: CONTENT_WIDTH,
      size: ALONE_SIZE,
      maxLines: 2,
      family: fonts.title,
      ratio,
    });
  } else {
    const size = fitTitle(context, headline, 76, fonts.title, CONTENT_WIDTH);
    revealLine(context, headline, CENTER_X, bandY + bandHeight / 2 + size * 0.34, size, ratio);
  }
  context.textAlign = 'left';
  if (note) {
    context.fillStyle = cardColors.sky;
    drawNote(context, note, {
      x: MARGIN,
      y: 1716,
      width: CONTENT_WIDTH,
      family: fonts.text,
      ratio: phase(progress, 0.75, 1),
    });
  }
}

function drawName(
  context: CanvasRenderingContext2D,
  { label, detail, best }: DuelSide,
  { nameY, detailY, text }: SideLayout,
  fonts: { title: string; text: string },
  progress: number
) {
  context.fillStyle = text;
  const size = fitTitle(context, label, NAME_SIZE, fonts.title, CONTENT_WIDTH);
  revealLine(context, label, MARGIN, nameY, size, phase(progress, 0.05, 0.4));
  setTextFont(context, 46, fonts.text, 700);
  revealLine(context, detail, MARGIN, detailY, 46, phase(progress, 0.3, 0.6));
  if (best) {
    setTextFont(context, 40, fonts.text);
    revealLine(context, best, MARGIN, detailY + 56, 40, phase(progress, 0.4, 0.7));
  }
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

  points.forEach(({ value, isPartial }, index) => {
    const ratio = spring(staggered(progress, [0.2, 0.8], index, points.length));
    // The hit goes through the bars as a wave
    const wave = 1 + beat * 0.07 * Math.sin((index / points.length) * TURN);
    const length = Math.max(0, (value / max) * height * ratio * wave);
    const x = MARGIN + index * step + (step - width) / 2;
    const y = direction === 1 ? base : base - length;
    const radius = Math.min(length, width / 2);

    context.save();
    context.globalAlpha = (isPartial ? 0.45 : 1) * getEdgeAlpha(index, points.length, continuation);
    context.fillStyle = bar;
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
