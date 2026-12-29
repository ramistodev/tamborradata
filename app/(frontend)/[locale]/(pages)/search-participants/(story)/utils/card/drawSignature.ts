import type { CardSignature } from '@/app/types/api/story.types';
import { CENTER_X, CONTENT_WIDTH, SAFE_TOP } from './constants';
import { fitTitle, revealLine, setTextFont } from './text';
import { phase } from './timing';
import type { CardFonts } from './types';

const NAME_SIZE = 56;
/** Smaller than this, the name and the school go in two lines. */
const MIN_NAME_SIZE = 36;
const YEARS_SIZE = 40;
const LINE_HEIGHT = 1.2;
/** From the top of the letters to the line they stand on, for a size of 1. */
const ASCENT = 0.76;
const SEPARATOR = ' · ';

interface SignatureOptions {
  fonts: CardFonts;
  color: string;
  progress: number;
}

/** Whose card it is: the name and the school, and the years under them. */
export function drawSignature(
  context: CanvasRenderingContext2D,
  { parts, years }: CardSignature,
  { fonts, color, progress }: SignatureOptions
) {
  const line = parts.join(SEPARATOR);
  const fits = fitTitle(context, line, NAME_SIZE, fonts.title, CONTENT_WIDTH) >= MIN_NAME_SIZE;
  let y = SAFE_TOP;

  context.fillStyle = color;
  context.textAlign = 'center';
  (fits ? [line] : parts).forEach((text) => {
    const biggest = fits ? NAME_SIZE : MIN_NAME_SIZE + 4;
    const size = fitTitle(context, text, biggest, fonts.title, CONTENT_WIDTH);
    revealLine(context, text, CENTER_X, y + size * ASCENT, size, phase(progress, 0, 0.3));
    y += size * LINE_HEIGHT;
  });

  setTextFont(context, YEARS_SIZE, fonts.text, 700);
  const { width } = context.measureText(years);
  const size = Math.min(YEARS_SIZE, (YEARS_SIZE * CONTENT_WIDTH) / width);
  setTextFont(context, size, fonts.text, 700);
  revealLine(context, years, CENTER_X, y + size * ASCENT, size, phase(progress, 0.15, 0.45));
  context.textAlign = 'left';
}
