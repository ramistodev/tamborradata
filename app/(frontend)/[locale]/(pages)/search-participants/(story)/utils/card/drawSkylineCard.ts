import type { SkylineArt, SkylinePoint } from '@/app/types/api/story.types';
import { CARD_HEIGHT, CARD_WIDTH, cardColors, CENTER_X, CONTENT_WIDTH, MARGIN } from './constants';
import { drawFacts } from './drawFacts';
import { fillCircle } from './shapes';
import { drawNote, drawTitle, setTitleFont } from './text';
import { easeOut, phase, spring } from './timing';
import type { CardPainting } from './types';

const BASE_Y = 900;
const HIGHEST = 520;
/** The line reaches the sides of the card, so what is missing goes on out of it. */
const FADE_WIDTH = 240;

interface Position {
  x: number;
  y: number;
  point: SkylinePoint;
}

/** The name through the editions, as mountains, with a flag on the highest one. */
export function drawSkylineCard({ context, content, art, frame }: CardPainting<SkylineArt>) {
  const { headline, note, facts, fonts } = content;
  const { progress, beat } = frame;
  const { points, hasBefore, hasAfter } = art;
  const max = Math.max(...points.map(({ value }) => value ?? 0)) || 1;
  const step = CONTENT_WIDTH / Math.max(1, points.length - 1);
  const rise = easeOut(phase(progress, 0.05, 0.6));

  context.fillStyle = cardColors.navy;
  context.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  const stretches = getStretches(
    points.map((point, index) => ({
      x: MARGIN + index * step,
      y: BASE_Y - ((point.value ?? 0) / max) * HIGHEST * rise * (1 + beat * 0.03),
      point,
    }))
  );

  for (const stretch of stretches) {
    const [first] = stretch;
    const last = stretch[stretch.length - 1];

    context.beginPath();
    stretch.forEach(({ x, y }) => context.lineTo(x, y));
    context.strokeStyle = cardColors.white;
    context.lineWidth = 12;
    context.lineJoin = 'round';
    context.lineCap = 'round';
    context.stroke();
    context.lineTo(last.x, BASE_Y);
    context.lineTo(first.x, BASE_Y);
    context.closePath();
    context.fillStyle = cardColors.blue;
    context.fill();

    for (const { x, y, point } of stretch) {
      fillCircle(context, x, y, 15, cardColors.white);
      if (point.isPartial) fillCircle(context, x, y, 8, cardColors.navy);
    }
  }

  context.textAlign = 'center';
  context.fillStyle = cardColors.sky;
  setTitleFont(context, Math.min(32, step * 0.47), fonts.title);
  points.forEach(({ year }, index) =>
    context.fillText(`’${String(year).slice(-2)}`, MARGIN + index * step, BASE_Y + 56)
  );
  context.textAlign = 'left';

  if (hasBefore) fadeSide(context, 0, FADE_WIDTH);
  if (hasAfter) fadeSide(context, CARD_WIDTH, CARD_WIDTH - FADE_WIDTH);

  const peak = stretches.flat().find(({ point }) => point.isPeak);
  if (peak) drawFlag(context, peak, fonts.title, spring(phase(progress, 0.55, 0.8)), beat);

  context.fillStyle = cardColors.white;
  const end = drawTitle(context, {
    text: headline,
    x: MARGIN,
    y: 1050,
    width: CONTENT_WIDTH,
    size: 116,
    maxLines: 3,
    family: fonts.title,
    ratio: phase(progress, 0.45, 0.85),
  });
  if (note) {
    context.fillStyle = cardColors.sky;
    drawNote(context, note, {
      x: MARGIN,
      y: end + 20,
      width: CONTENT_WIDTH,
      family: fonts.text,
      ratio: easeOut(phase(progress, 0.75, 1)),
    });
  }
  drawFacts(context, facts, { fonts, color: cardColors.white, progress });
}

/** The line breaks in the years without data instead of joining the ones around them. */
function getStretches(positions: Position[]): Position[][] {
  const stretches: Position[][] = [[]];

  for (const position of positions) {
    if (position.point.value === null) stretches.push([]);
    else stretches[stretches.length - 1].push(position);
  }

  return stretches.filter((stretch) => stretch.length > 0);
}

/** From the background at `from` to nothing at `to`. */
function fadeSide(context: CanvasRenderingContext2D, from: number, to: number) {
  const gradient = context.createLinearGradient(from, 0, to, 0);
  gradient.addColorStop(0, cardColors.navy);
  gradient.addColorStop(1, `${cardColors.navy}00`);
  context.fillStyle = gradient;
  context.fillRect(Math.min(from, to), BASE_Y - HIGHEST - 40, FADE_WIDTH, HIGHEST + 120);
}

function drawFlag(
  context: CanvasRenderingContext2D,
  { x, y, point }: Position,
  family: string,
  scale: number,
  beat: number
) {
  if (scale <= 0) return;

  // It waves to the side with more room
  const side = x > CENTER_X ? -1 : 1;
  const width = 250;
  const height = 116;
  const pole = 236 * scale;
  const wave = beat * 14;

  fillCircle(context, x, y, 22, cardColors.mine);
  context.fillStyle = cardColors.mine;
  context.fillRect(x - 5, y - pole, 10, pole);
  context.beginPath();
  context.moveTo(x, y - pole);
  context.lineTo(x + side * width * scale, y - pole + wave);
  context.lineTo(x + side * (width - 34) * scale, y - pole + height / 2 + wave);
  context.lineTo(x + side * width * scale, y - pole + height + wave);
  context.lineTo(x, y - pole + height);
  context.closePath();
  context.fill();

  context.save();
  context.globalAlpha = Math.min(1, scale);
  context.fillStyle = cardColors.navy;
  context.textAlign = 'center';
  setTitleFont(context, 68, family);
  context.fillText(String(point.year), x + side * 108, y - pole + 82 + wave / 2);
  context.restore();
}
