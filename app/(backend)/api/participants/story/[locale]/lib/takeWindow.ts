import type { Continuation } from '@/app/types/api/story.types';

interface ItemsWindow<Item> extends Continuation {
  items: Item[];
  /** Index of the first one in the whole list. */
  start: number;
}

/** Up to `size` items around the one at `center`, without leaving a side empty. */
export function takeWindow<Item>(all: Item[], size: number, center: number): ItemsWindow<Item> {
  const lastStart = Math.max(0, all.length - size);
  const start = Math.min(lastStart, Math.max(0, center - Math.floor(size / 2)));

  return {
    items: all.slice(start, start + size),
    start,
    hasBefore: start > 0,
    hasAfter: start < lastStart,
  };
}
