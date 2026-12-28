import type { Random } from '../types';

/** Whole number between `min` and `max`, both included. */
export function randomInteger(random: Random, min: number, max: number): number {
  return min + Math.floor(random() * (max - min + 1));
}

export function pickRandom<T>(random: Random, items: readonly T[]): T {
  return items[randomInteger(random, 0, items.length - 1)];
}

/** `size` items in random order, without repeating any. */
export function sampleRandom<T>(random: Random, items: readonly T[], size: number): T[] {
  const pool = [...items];
  const sample: T[] = [];

  while (sample.length < size && pool.length > 0) {
    sample.push(...pool.splice(randomInteger(random, 0, pool.length - 1), 1));
  }

  return sample;
}
