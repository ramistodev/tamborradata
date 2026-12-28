/** How far the animation is, every part from 0 to 1. */
export interface DotFieldView {
  /** Dots that have already appeared. */
  filled: number;
  /** From every dot on the screen to a few of them, big. */
  zoom: number;
  /** The dots of the person and their years. */
  mine: number;
}

export interface DotField {
  width: number;
  height: number;
  total: number;
  editionsCount: number;
  /** Editions of the person, in order. */
  years: number[];
  font: string;
}

export const fieldColors = {
  background: '#08101f',
  dot: '#7fabff',
  mine: '#ffd23f',
};

const ZOOMED_CELL = 28;
/** Space of the drum, where a year would be hidden. */
const FOOTER = 150;
/** Smaller dots are squares: nobody can tell, and there are thousands of them. */
const MIN_ROUND_CELL = 8;
const DOT_RADIUS = 0.34;
const SQUARE_SIZE = 0.72;
const MINE_RADIUS = 0.5;
const ALPHAS = [0.45, 0.8];
const COLUMN_OFFSETS = [0, 2, 1];
const MAX_LABEL = 34;

const mix = (from: number, to: number, ratio: number) => from + (to - from) * ratio;
const clamp = (value: number) => Math.min(1, Math.max(0, value));

/** A dot per participation. The stripes only give it texture, they are not to scale. */
export function drawDotField(
  context: CanvasRenderingContext2D,
  { width, height, total, editionsCount, years, font }: DotField,
  { filled, zoom, mine }: DotFieldView
) {
  const columns = Math.max(1, Math.round(Math.sqrt((total * width) / height)));
  const rows = Math.ceil(total / columns);
  const initialCell = width / columns;
  // Multiplying instead of adding makes the speed of the zoom feel constant
  const cell = initialCell * (ZOOMED_CELL / initialCell) ** zoom;

  const getX = (column: number) => width / 2 + (column + 0.5 - columns / 2) * cell;
  const getY = (row: number) => height / 2 + (row + 0.5 - rows / 2) * cell;

  const firstRow = Math.max(0, Math.floor(rows / 2 - height / 2 / cell));
  const lastRow = Math.min(rows * filled, rows / 2 + height / 2 / cell + 1);
  const firstColumn = Math.max(0, Math.floor(columns / 2 - width / 2 / cell));
  const lastColumn = Math.min(columns, columns / 2 + width / 2 / cell + 1);

  // Where the dots of the person will be once the zoom is over
  const zoomedTop = Math.ceil(rows / 2 - height / 2 / ZOOMED_CELL);
  const zoomedLeft = Math.ceil(columns / 2 - width / 2 / ZOOMED_CELL);
  const zoomedRows = Math.max(years.length, Math.floor((height - FOOTER) / ZOOMED_CELL));
  const stripe = zoomedRows / years.length;

  context.fillStyle = fieldColors.background;
  context.fillRect(0, 0, width, height);
  context.fillStyle = fieldColors.dot;

  const isRound = cell >= MIN_ROUND_CELL;
  const size = cell * SQUARE_SIZE;
  const left = getX(firstColumn) - size / 2;
  const right = getX(Math.ceil(lastColumn) - 1) + size / 2;

  for (let row = firstRow; row < lastRow; row++) {
    const edition = Math.floor((row * editionsCount) / rows);
    const block = Math.max(0, Math.floor((row - zoomedTop) / stripe));
    const y = getY(row);

    context.globalAlpha = mix(ALPHAS[edition % 2], ALPHAS[block % 2], zoom);
    if (!isRound) {
      // The whole row at once: the gaps between its squares are opened below
      context.fillRect(left, y - size / 2, right - left, size);
      continue;
    }

    context.beginPath();
    for (let column = firstColumn; column < lastColumn; column++) {
      const x = getX(column);
      context.moveTo(x + cell * DOT_RADIUS, y);
      context.arc(x, y, cell * DOT_RADIUS, 0, Math.PI * 2);
    }
    context.fill();
  }

  if (!isRound) {
    // Rows plus columns instead of rows by columns: there can be hundreds of thousands of dots
    context.globalAlpha = 1;
    context.fillStyle = fieldColors.background;
    for (let column = firstColumn; column < lastColumn; column++) {
      context.fillRect(getX(column) + size / 2, 0, cell - size, height);
    }
  }

  const labelSize = Math.min(MAX_LABEL, stripe * ZOOMED_CELL * 0.8);
  context.font = `850 ${labelSize}px ${font}`;
  context.textBaseline = 'middle';

  years.forEach((year, index) => {
    const progress = clamp(mine * years.length - index);
    if (progress === 0) return;

    const row = zoomedTop + Math.floor((index + 0.5) * stripe);
    const column =
      zoomedLeft +
      Math.floor((width / ZOOMED_CELL) * 0.3) +
      COLUMN_OFFSETS[index % COLUMN_OFFSETS.length];
    const x = getX(column);
    const y = getY(row);
    const labelX = x + cell * 0.85;

    context.globalAlpha = progress;
    context.fillStyle = fieldColors.background;
    context.beginPath();
    context.roundRect(
      x - cell * 0.62,
      y - Math.max(cell * 0.62, labelSize * 0.6),
      labelX - x + cell + context.measureText(String(year)).width,
      Math.max(cell * 1.24, labelSize * 1.2),
      cell
    );
    context.fill();

    context.fillStyle = fieldColors.mine;
    context.beginPath();
    context.arc(x, y, cell * mix(DOT_RADIUS, MINE_RADIUS, progress), 0, Math.PI * 2);
    context.fill();
    context.fillText(String(year), labelX, y + labelSize * 0.06);
  });

  context.globalAlpha = 1;
}
