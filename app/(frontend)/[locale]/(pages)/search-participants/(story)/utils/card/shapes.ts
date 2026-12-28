import type { CardPoint, CardSticker } from '@/app/types/api/story.types';
import { cardColors, TURN } from './constants';
import { setTextFont, setTitleFont } from './text';
import type { CardFonts } from './types';

type Context = CanvasRenderingContext2D;

export function fillCircle(context: Context, x: number, y: number, radius: number, color: string) {
  context.fillStyle = color;
  context.beginPath();
  context.arc(x, y, Math.max(0, radius), 0, TURN);
  context.fill();
}

interface StickOptions {
  /** Where it starts and ends, going up from the origin of the canvas. */
  from: number;
  to: number;
  width: number;
  color: string;
  background: string;
}

/** The stick of an edition: dotted, with an empty tip, when the edition is missing schools. */
export function drawStick(
  context: Context,
  { isPartial }: Pick<CardPoint, 'isPartial'>,
  { from, to, width, color, background }: StickOptions
) {
  const tip = width * 2;

  context.strokeStyle = color;
  context.lineWidth = width;
  context.lineCap = 'round';
  context.setLineDash(isPartial ? [1, width * 2] : []);
  context.beginPath();
  context.moveTo(0, -from);
  context.lineTo(0, -to);
  context.stroke();
  context.setLineDash([]);

  fillCircle(context, 0, -to, tip, isPartial ? background : color);
  if (isPartial) {
    context.lineWidth = width * 0.75;
    context.stroke();
  }
}

/** A round sticker, a bit tilted, as if someone had put it there. */
export function drawSticker(
  context: Context,
  { label, value }: CardSticker,
  { x, y, scale, fonts }: { x: number; y: number; scale: number; fonts: CardFonts }
) {
  if (scale <= 0) return;

  context.save();
  context.translate(x, y);
  context.rotate(0.2);
  context.scale(scale, scale);
  fillCircle(context, 0, 0, 104, cardColors.mine);
  context.fillStyle = cardColors.navy;
  context.textAlign = 'center';
  setTextFont(context, 32, fonts.text, 700);
  context.fillText(label, 0, -34);
  // Four digits are still inside
  setTitleFont(context, value.length > 3 ? 62 : 92, fonts.title);
  context.fillText(value, 0, 48);
  context.restore();
}
