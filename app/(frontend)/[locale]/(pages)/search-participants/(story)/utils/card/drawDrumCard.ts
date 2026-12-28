import type { DrumArt } from '@/app/types/api/story.types';
import {
  cardColors,
  CARD_HEIGHT,
  CARD_WIDTH,
  CENTER_X,
  CONTENT_WIDTH,
  MARGIN,
  TURN,
} from './constants';
import { drawFacts } from './drawFacts';
import { drawSignature } from './drawSignature';
import { getEdgeAlpha } from './edges';
import { drawStick, fillCircle } from './shapes';
import { drawNote, drawTitle, fitTitle } from './text';
import { easeOut, phase, spring, staggered } from './timing';
import type { CardPainting } from './types';

const DRUM_Y = 645;
const DRUM_RADIUS = 245;
const SHORTEST = 30;
const LONGEST = 145;

/** The drum of a name: from above, with a stick for each edition as long as the name was heard. */
export function drawDrumCard({ context, content, art, frame }: CardPainting<DrumArt>) {
  const { signature, headline, note, facts, fonts } = content;
  const { progress, beat } = frame;
  const { points } = art;
  const max = Math.max(1, ...points.map(({ value }) => value));

  context.fillStyle = cardColors.blue;
  context.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // The sound of the hit, going away
  if (beat > 0) {
    context.save();
    context.globalAlpha = beat * 0.35;
    context.strokeStyle = cardColors.white;
    context.lineWidth = 6;
    context.beginPath();
    context.arc(CENTER_X, DRUM_Y, DRUM_RADIUS + (1 - beat) * 330, 0, TURN);
    context.stroke();
    context.restore();
  }

  points.forEach((point, index) => {
    const ratio = spring(staggered(progress, [0.15, 0.7], index, points.length));
    const length = SHORTEST + (point.value / max) * (LONGEST - SHORTEST);
    context.save();
    context.translate(CENTER_X, DRUM_Y);
    context.rotate((index / points.length) * TURN);
    context.globalAlpha = getEdgeAlpha(index, points.length, art);
    drawStick(context, point, {
      from: DRUM_RADIUS - 40,
      to: DRUM_RADIUS - 40 + (length + 40) * ratio + beat * 16,
      width: point.mine ? 16 : 11,
      color: point.mine ? cardColors.mine : cardColors.white,
      background: cardColors.blue,
    });
    context.restore();
  });

  const size = spring(phase(progress, 0, 0.35));
  context.save();
  context.translate(CENTER_X, DRUM_Y);
  context.scale(size, size);
  fillCircle(context, 0, 0, DRUM_RADIUS, cardColors.navy);
  context.scale(1 - beat * 0.05, 1 - beat * 0.05);
  fillCircle(context, 0, 0, DRUM_RADIUS - 34, cardColors.white);
  context.strokeStyle = 'rgba(8, 16, 31, 0.2)';
  context.lineWidth = 4;
  context.beginPath();
  context.arc(0, 0, DRUM_RADIUS - 58, 0, TURN);
  context.stroke();
  context.fillStyle = cardColors.navy;
  context.textAlign = 'center';
  const nameSize = fitTitle(context, art.name, 160, fonts.title, 2 * DRUM_RADIUS - 150);
  context.fillText(art.name, 0, nameSize * 0.36);
  context.restore();

  drawSignature(context, signature, { fonts, color: cardColors.white, progress });

  context.fillStyle = cardColors.white;
  const end = drawTitle(context, {
    text: headline,
    x: MARGIN,
    y: 1070,
    width: CONTENT_WIDTH,
    size: 108,
    maxLines: 3,
    family: fonts.title,
    ratio: phase(progress, 0.45, 0.85),
  });
  if (note) {
    drawNote(context, note, {
      x: MARGIN,
      y: end + 24,
      width: CONTENT_WIDTH,
      family: fonts.text,
      ratio: easeOut(phase(progress, 0.75, 1)),
    });
  }
  drawFacts(context, facts, { fonts, color: cardColors.white, progress });
}
