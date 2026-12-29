import type { CardFact } from '@/app/types/api/story.types';
import { CONTENT_WIDTH, MARGIN } from './constants';
import { fitTitle, revealLine, setTextFont, wrapText } from './text';
import { easeOut, phase, staggered } from './timing';
import type { CardFonts } from './types';

/** Top of the last row. The others go over it. */
const LAST_ROW_Y = 1572;
const ROW_HEIGHT = 200;
const COLUMNS = 3;
const VALUE_SIZE = 88;
const LABEL_SIZE = 32;
const MIN_LABEL_SIZE = 24;
const LABEL_LINES = 2;
const GAP = 32;

/** Four of them are two and two, not three and one. */
const getColumns = (facts: CardFact[]) =>
  facts.length === 4 ? 2 : Math.min(COLUMNS, facts.length);

/** Where the figures start, for what goes over them. */
export function getFactsTop(facts: CardFact[]): number {
  const rows = Math.max(1, Math.ceil(facts.length / COLUMNS));
  return LAST_ROW_Y - (rows - 1) * ROW_HEIGHT;
}

interface FactsOptions {
  fonts: CardFonts;
  color: string;
  progress: number;
}

/** The figures at the foot of a card, in rows under a line. */
export function drawFacts(
  context: CanvasRenderingContext2D,
  facts: CardFact[],
  { fonts, color, progress }: FactsOptions
) {
  if (facts.length === 0) return;

  const columns = getColumns(facts);
  const top = getFactsTop(facts);
  const column = (CONTENT_WIDTH + GAP) / columns;
  const width = column - GAP;
  context.fillStyle = color;
  context.fillRect(MARGIN, top, CONTENT_WIDTH * easeOut(phase(progress, 0.6, 0.85)), 6);

  facts.forEach(({ label, value }, index) => {
    const x = MARGIN + (index % columns) * column;
    const y = top + Math.floor(index / columns) * ROW_HEIGHT;
    const size = fitTitle(context, value, VALUE_SIZE, fonts.title, width);
    const ratio = staggered(progress, [0.65, 1], index, facts.length);
    revealLine(context, value, x, y + 102, size, ratio);

    context.save();
    context.globalAlpha *= ratio;
    fitLabel(context, label, fonts.text, width).forEach((line, row) =>
      context.fillText(line, x, y + 146 + row * 36)
    );
    context.restore();
  });
}

/** The lines of a label, smaller when a long name does not fit in them. */
function fitLabel(
  context: CanvasRenderingContext2D,
  label: string,
  family: string,
  width: number
): string[] {
  let size = LABEL_SIZE;
  setTextFont(context, size, family);
  let lines = wrapText(context, label, width);

  while (lines.length > LABEL_LINES && size > MIN_LABEL_SIZE) {
    size -= 2;
    setTextFont(context, size, family);
    lines = wrapText(context, label, width);
  }

  return lines.slice(0, LABEL_LINES);
}
