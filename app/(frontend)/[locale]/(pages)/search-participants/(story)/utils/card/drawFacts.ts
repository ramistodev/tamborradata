import type { CardFact } from '@/app/types/api/story.types';
import { CONTENT_WIDTH, MARGIN } from './constants';
import { fitTitle, revealLine, setTextFont, wrapText } from './text';
import { easeOut, phase, staggered } from './timing';
import type { CardFonts } from './types';

const TOP = 1572;
const VALUE_SIZE = 88;
const LABEL_SIZE = 32;
const GAP = 32;

interface FactsOptions {
  fonts: CardFonts;
  color: string;
  progress: number;
}

/** The figures at the foot of a card, side by side under a line. */
export function drawFacts(
  context: CanvasRenderingContext2D,
  facts: CardFact[],
  { fonts, color, progress }: FactsOptions
) {
  if (facts.length === 0) return;

  const column = (CONTENT_WIDTH + GAP) / facts.length;
  context.fillStyle = color;
  context.fillRect(MARGIN, TOP, CONTENT_WIDTH * easeOut(phase(progress, 0.6, 0.85)), 6);

  facts.forEach(({ label, value }, index) => {
    const x = MARGIN + index * column;
    const size = fitTitle(context, value, VALUE_SIZE, fonts.title, column - GAP);
    const ratio = staggered(progress, [0.65, 1], index, facts.length);
    revealLine(context, value, x, TOP + 102, size, ratio);

    setTextFont(context, LABEL_SIZE, fonts.text);
    context.save();
    context.globalAlpha *= ratio;
    wrapText(context, label, column - GAP)
      .slice(0, 2)
      .forEach((line, row) => context.fillText(line, x, TOP + 152 + row * 38));
    context.restore();
  });
}
