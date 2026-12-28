import type { CardSignature } from '@/app/types/api/story.types';
import { CONTENT_WIDTH, MARGIN } from './constants';
import { fitTitle, revealLine, setTextFont } from './text';
import { phase } from './timing';
import type { CardFonts } from './types';

const NAME_SIZE = 104;
const NAME_Y = 158;
/** Without the detail, the name takes its room too. */
const ALONE_NAME_SIZE = 150;
const ALONE_NAME_Y = 196;
const DETAIL_SIZE = 42;
const DETAIL_Y = 218;

interface SignatureOptions {
  fonts: CardFonts;
  color: string;
  progress: number;
}

/** Whose card it is, at the top and as big as it fits. */
export function drawSignature(
  context: CanvasRenderingContext2D,
  signature: CardSignature | null,
  { fonts, color, progress }: SignatureOptions
) {
  if (!signature) return;

  const { name, detail } = signature;
  const biggest = detail ? NAME_SIZE : ALONE_NAME_SIZE;
  context.fillStyle = color;
  const nameSize = fitTitle(context, name, biggest, fonts.title, CONTENT_WIDTH);
  revealLine(
    context,
    name,
    MARGIN,
    detail ? NAME_Y : ALONE_NAME_Y,
    nameSize,
    phase(progress, 0, 0.3)
  );
  if (!detail) return;

  setTextFont(context, DETAIL_SIZE, fonts.text, 700);
  const { width } = context.measureText(detail);
  // Never bigger than the name
  const detailSize = Math.min(DETAIL_SIZE, nameSize, (DETAIL_SIZE * CONTENT_WIDTH) / width);
  setTextFont(context, detailSize, fonts.text, 700);
  revealLine(context, detail, MARGIN, DETAIL_Y, detailSize, phase(progress, 0.15, 0.45));
}
