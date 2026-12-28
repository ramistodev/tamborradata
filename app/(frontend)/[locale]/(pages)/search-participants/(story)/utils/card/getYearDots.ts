import type { YearArt } from '@/app/types/api/story.types';
import { fitTitle } from './text';

const WIDTH = 936;
const HEIGHT = 850;
const DIGITS_SIZE = 640;

export interface YearDots {
  positions: { x: number; y: number }[];
  /** Distance between two of them. */
  step: number;
}

/** Placing the dots reads the pixels of the digits, and it only has to be done once for each card. */
const cache = new WeakMap<YearArt, YearDots>();

/** One place for each participant inside the digits of the year, written in two lines. */
export function getYearDots(art: YearArt, family: string): YearDots {
  const cached = cache.get(art);
  if (cached) return cached;

  const dots = placeDots(art, family);
  cache.set(art, dots);
  return dots;
}

function placeDots({ year, total }: YearArt, family: string): YearDots {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context || total === 0) return { positions: [], step: 1 };

  const digits = String(year);
  [digits.slice(0, 2), digits.slice(2)].forEach((line, index) => {
    const size = fitTitle(context, line, DIGITS_SIZE, family, WIDTH);
    // Capped, so both lines fit whatever their digits are
    const fitted = fitTitle(context, line, Math.min(size, 540), family, WIDTH);
    const { width } = context.measureText(line);
    context.fillText(line, (WIDTH - width) / 2, (index + 1) * (HEIGHT / 2) - (425 - fitted * 0.74));
  });
  const { data } = context.getImageData(0, 0, WIDTH, HEIGHT);

  const findPlaces = (step: number) => {
    const places: { x: number; y: number }[] = [];
    for (let row = 0, y = step / 2; y < HEIGHT; row++, y += step * 0.87) {
      for (let x = step / 2 + (row % 2) * (step / 2); x < WIDTH; x += step) {
        if (data[(Math.floor(y) * WIDTH + Math.floor(x)) * 4 + 3] > 128) places.push({ x, y });
      }
    }
    return places;
  };

  let step = 60;
  let places = findPlaces(step);
  while (places.length < total && step > 2) {
    step *= 0.98;
    places = findPlaces(step);
  }

  // A few places are left over: the empty ones are spread too
  return {
    step,
    positions: Array.from(
      { length: Math.min(total, places.length) },
      (_, index) => places[Math.floor((index * places.length) / Math.min(total, places.length))]
    ),
  };
}
