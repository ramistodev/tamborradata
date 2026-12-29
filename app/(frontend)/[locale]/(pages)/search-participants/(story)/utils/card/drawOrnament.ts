import { cardArtTypes, type CardArtType } from '@/app/types/api/story.types';
import { cardColors, CENTER_X, TURN } from './constants';
import { fillCircle } from './shapes';
import { phase, spring } from './timing';
import type { CardFrame } from './types';

type Context = CanvasRenderingContext2D;

interface OrnamentColors {
  drum: string;
  /** The skin and the ropes. */
  skin: string;
  sticks: string;
}

const { blue, light, mine, navy, sky, white } = cardColors;

const ornamentColors: Record<CardArtType, OrnamentColors> = {
  [cardArtTypes.drum]: { drum: navy, skin: white, sticks: white },
  [cardArtTypes.skyline]: { drum: light, skin: navy, sticks: white },
  [cardArtTypes.drums]: { drum: blue, skin: sky, sticks: navy },
  [cardArtTypes.duel]: { drum: blue, skin: sky, sticks: navy },
  [cardArtTypes.year]: { drum: navy, skin: light, sticks: navy },
  [cardArtTypes.crowd]: { drum: blue, skin: white, sticks: navy },
  [cardArtTypes.poster]: { drum: navy, skin: mine, sticks: navy },
};

/** Their drawing already is a big drum, so another one would be too much. */
const stickOnlyCards: CardArtType[] = [cardArtTypes.drum, cardArtTypes.crowd];

/** Middle of the space over the signature. */
const CENTER_Y = 124;
const SCALE = 1.6;

/**
 * The drum of the story over the signature. Instagram may cover it with its header, so it never says
 * anything.
 */
export function drawOrnament(context: Context, type: CardArtType, { progress, beat }: CardFrame) {
  const colors = ornamentColors[type];
  const size = SCALE * spring(phase(progress, 0, 0.35));

  context.save();
  context.translate(CENTER_X, CENTER_Y);
  context.scale(size, size);
  if (stickOnlyCards.includes(type)) {
    drawStick(context, -1, { from: [-40, -30], to: [34, 26], color: colors.sticks, beat });
    drawStick(context, 1, { from: [40, -30], to: [-34, 26], color: colors.sticks, beat });
  } else {
    drawDrum(context, colors);
    drawStick(context, -1, { from: [-54, -44], to: [-12, -16], color: colors.sticks, beat });
    drawStick(context, 1, { from: [54, -44], to: [12, -16], color: colors.sticks, beat });
  }
  context.restore();
}

/** The same shape as the `Drum` component, around the origin. */
function drawDrum(context: Context, { drum, skin }: OrnamentColors) {
  context.fillStyle = drum;
  context.beginPath();
  context.moveTo(-42, -8);
  context.lineTo(-42, 26);
  context.bezierCurveTo(-42, 36, -23, 44, 0, 44);
  context.bezierCurveTo(23, 44, 42, 36, 42, 26);
  context.lineTo(42, -8);
  context.fill();

  context.strokeStyle = skin;
  context.lineWidth = 2.5;
  context.lineJoin = 'round';
  context.beginPath();
  context.moveTo(-42, 0);
  [
    [-28, 38],
    [-14, 6],
    [0, 44],
    [14, 6],
    [28, 38],
    [42, 0],
  ].forEach(([x, y]) => context.lineTo(x, y));
  context.stroke();

  context.fillStyle = skin;
  context.strokeStyle = drum;
  context.lineWidth = 5;
  context.beginPath();
  context.ellipse(0, -8, 44, 15, 0, 0, TURN);
  context.fill();
  context.stroke();
}

interface StickOptions {
  from: [number, number];
  /** The tip. */
  to: [number, number];
  color: string;
  beat: number;
}

/** It turns around the hand, on the left (-1) or on the right (1). */
function drawStick(context: Context, side: number, { from, to, color, beat }: StickOptions) {
  const [handX, handY] = from;
  const x = to[0] - handX;
  const y = to[1] - handY;

  context.save();
  context.translate(handX, handY);
  context.rotate(side * beat * 0.2);
  context.strokeStyle = color;
  context.lineWidth = 4.5;
  context.lineCap = 'round';
  context.beginPath();
  context.moveTo(0, 0);
  context.lineTo(x, y);
  context.stroke();
  fillCircle(context, x, y, 5, color);
  context.restore();
}
