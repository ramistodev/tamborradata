import { easeOut } from './timing';

const LINE_HEIGHT = 0.98;

type Context = CanvasRenderingContext2D;

export const setTitleFont = (context: Context, size: number, family: string) => {
  context.font = `850 ${size}px ${family}`;
};

export const setTextFont = (context: Context, size: number, family: string, weight = 500) => {
  context.font = `${weight} ${size}px ${family}`;
};

/** The biggest size, up to `size`, a single line fits in. */
export function fitTitle(
  context: Context,
  text: string,
  size: number,
  family: string,
  available: number
): number {
  setTitleFont(context, size, family);
  const { width } = context.measureText(text);
  const fitted = width > available ? Math.floor((size * available) / width) : size;
  setTitleFont(context, fitted, family);

  return fitted;
}

export function wrapText(context: Context, text: string, available: number): string[] {
  const lines: string[] = [];

  for (const word of text.split(' ')) {
    const last = lines.at(-1);
    const joined = `${last} ${word}`;
    if (last !== undefined && context.measureText(joined).width <= available) {
      lines[lines.length - 1] = joined;
    } else {
      lines.push(word);
    }
  }

  return lines;
}

/** A line that comes up from behind an edge. `y` is its baseline. */
export function revealLine(
  context: Context,
  text: string,
  x: number,
  y: number,
  size: number,
  ratio: number
) {
  if (ratio <= 0) return;

  context.save();
  context.beginPath();
  context.rect(-context.canvas.width, y - size, context.canvas.width * 4, size * 1.28);
  context.clip();
  context.fillText(text, x, y + (1 - easeOut(Math.min(1, ratio))) * size * 1.3);
  context.restore();
}

interface TextBlock {
  text: string;
  x: number;
  /** Top of the block. */
  y: number;
  width: number;
  size: number;
  maxLines: number;
  family: string;
  ratio: number;
}

/** A title in as many lines as allowed, smaller when they are not enough. Returns where it ends. */
export function drawTitle(
  context: Context,
  { text, x, y, width, size, maxLines, family, ratio }: TextBlock
): number {
  let fitted = size;
  let lines: string[];

  do {
    setTitleFont(context, fitted, family);
    lines = wrapText(context, text, width);
    fitted -= 4;
  } while (
    fitted > 40 &&
    (lines.length > maxLines || lines.some((line) => context.measureText(line).width > width))
  );
  fitted += 4;

  lines.forEach((line, index) =>
    revealLine(
      context,
      line,
      x,
      y + fitted * (0.78 + index * LINE_HEIGHT),
      fitted,
      ratio * (1 + lines.length * 0.3) - index * 0.3
    )
  );

  return y + lines.length * fitted * LINE_HEIGHT;
}

/** Running text. Returns where it ends. */
export function drawNote(
  context: Context,
  text: string,
  { x, y, width, family, ratio }: Omit<TextBlock, 'text' | 'size' | 'maxLines'>
): number {
  const size = 38;
  const lineHeight = 50;
  setTextFont(context, size, family);
  const lines = wrapText(context, text, width);

  context.save();
  context.globalAlpha *= ratio;
  lines.forEach((line, index) => context.fillText(line, x, y + size + index * lineHeight));
  context.restore();

  return y + lines.length * lineHeight;
}
