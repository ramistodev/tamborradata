/** Space left over the highest value and under zero, in percentage of the height. */
const TOP = 8;
const BOTTOM = 4;

/** Horizontal centre of a column, in percentage of the width. */
export const getX = (index: number, total: number): number => ((index + 0.5) / total) * 100;

/** Distance from the top, in percentage of the height. `ratio` goes from 0 to 1. */
export const getY = (ratio: number): number => TOP + (1 - ratio) * (100 - TOP - BOTTOM);

/** The opposite of `getY`, kept between 0 and 1. */
export const getRatio = (y: number): number =>
  Math.min(1, Math.max(0, 1 - (y - TOP) / (100 - TOP - BOTTOM)));

/** SVG path through the ratios. It breaks where there is no data instead of going down to zero. */
export function buildPath(ratios: (number | null)[]): string {
  return ratios
    .map((ratio, index) => {
      if (ratio === null) return '';
      const isStart = index === 0 || ratios[index - 1] === null;
      return `${isStart ? 'M' : 'L'}${getX(index, ratios.length)} ${getY(ratio)}`;
    })
    .join(' ');
}

export function toRatios(values: (number | null)[]): (number | null)[] {
  const max = Math.max(...values.map((value) => value ?? 0)) || 1;
  return values.map((value) => (value === null ? null : value / max));
}
