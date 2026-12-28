import type { CrowdArt } from '@/app/types/api/story.types';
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
import { drawSticker, fillCircle } from './shapes';
import { drawNote, drawTitle } from './text';
import { easeOut, phase, spring } from './timing';
import type { CardPainting } from './types';

const DRUM_Y = 620;
/** The drum leaves room for the signature. */
const SCALE = 0.84;
const DRUM_RADIUS = 430;
const SKIN_RADIUS = 372;
const LUGS = 16;

/** Each dot turns this much from the previous one, as the seeds of a sunflower. */
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

/** Everyone the school took, on the skin of a drum, with the ones that share the name. */
export function drawCrowdCard({ context, content, art, frame }: CardPainting<CrowdArt>) {
  const { signature, headline, note, sticker, facts, fonts } = content;
  const { progress, beat } = frame;
  const { total, highlighted } = art;

  context.fillStyle = cardColors.white;
  context.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  context.save();
  context.translate(CENTER_X, DRUM_Y);
  const size = SCALE * spring(phase(progress, 0, 0.3));
  context.scale(size, size);
  fillCircle(context, 0, 0, DRUM_RADIUS, cardColors.navy);
  context.fillStyle = cardColors.light;
  for (let index = 0; index < LUGS; index++) {
    context.save();
    context.rotate((index / LUGS) * TURN);
    context.beginPath();
    context.roundRect(-13, -DRUM_RADIUS + 12, 26, 36, 10);
    context.fill();
    context.restore();
  }
  fillCircle(context, 0, 0, SKIN_RADIUS + 6, cardColors.sky);

  // In the middle rings, spread, so each one can be told apart. Their place means nothing
  const places = Array.from({ length: highlighted }, (_, index) =>
    Math.floor(((index + 0.5) / highlighted) * total * 0.9)
  );
  const mine = places[Math.floor(places.length / 2)];
  const radius = (SKIN_RADIUS / Math.sqrt(total)) * 0.66;

  const drawDot = (index: number, color: string, scale: number, start: number) => {
    const distance = SKIN_RADIUS * 0.96 * Math.sqrt((index + 0.5) / total);
    const angle = index * GOLDEN_ANGLE;
    // The hit moves the dots away from the centre
    const push = 1 + beat * 0.03 * (1 - distance / SKIN_RADIUS);
    const ratio = spring(phase(progress, start, start + 0.15));
    const x = Math.cos(angle) * distance * push;
    const y = Math.sin(angle) * distance * push;
    fillCircle(context, x, y, radius * scale * ratio, color);
  };

  for (let index = 0; index < total; index++) {
    drawDot(index, '#8fb4f5', 1, 0.2 + (index / total) * 0.3);
  }
  places.forEach((place, index) => {
    const isMine = place === mine;
    const start = 0.62 + (index / places.length) * 0.15;
    const pulse = 1 + beat * 0.25;
    drawDot(place, isMine ? cardColors.navy : cardColors.sky, (isMine ? 2.2 : 1.75) * pulse, start);
    drawDot(place, isMine ? cardColors.mine : cardColors.blue, (isMine ? 1.8 : 1.5) * pulse, start);
  });
  context.restore();

  drawSignature(context, signature, { fonts, color: cardColors.navy, progress });

  context.fillStyle = cardColors.navy;
  const end = drawTitle(context, {
    text: headline,
    x: MARGIN,
    y: 1040,
    width: CONTENT_WIDTH,
    size: 106,
    maxLines: 3,
    family: fonts.title,
    ratio: phase(progress, 0.5, 0.85),
  });
  if (note) {
    context.fillStyle = '#44516f';
    drawNote(context, note, {
      x: MARGIN,
      y: end + 24,
      width: CONTENT_WIDTH,
      family: fonts.text,
      ratio: easeOut(phase(progress, 0.75, 1)),
    });
  }
  drawFacts(context, facts, { fonts, color: cardColors.navy, progress });
  if (sticker) {
    const scale = spring(phase(progress, 0.8, 1));
    drawSticker(context, sticker, { x: 940, y: 900, scale, fonts });
  }
}
