import { useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { getRatio } from '../utils/chartGeometry';

const START = 0.5;
const KEY_STEP = 0.05;

const KEY_CHANGES: Record<string, number> = {
  ArrowUp: KEY_STEP,
  ArrowDown: -KEY_STEP,
};

/** A line drawn with the finger over some columns, or with the arrows on each one of them. */
export function useDrawing(columns: number, isLocked: boolean, saved?: number[]) {
  const [heights, setHeights] = useState<number[]>(() =>
    saved?.length === columns ? saved : Array(columns).fill(START)
  );
  const [isTouched, setIsTouched] = useState(false);
  const lastColumn = useRef<number | null>(null);

  function draw(event: PointerEvent<HTMLElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * columns;
    const column = Math.min(columns - 1, Math.max(0, Math.floor(x)));
    const height = getRatio(((event.clientY - box.top) / box.height) * 100);
    const from = lastColumn.current ?? column;

    // A quick stroke skips columns, so the ones in between are filled in
    setHeights((previous) =>
      previous.map((old, index) => {
        if (index === column) return height;
        const isBetween = index > Math.min(from, column) && index < Math.max(from, column);
        if (!isBetween) return old;
        return previous[from] + ((height - previous[from]) * (index - from)) / (column - from);
      })
    );
    lastColumn.current = column;
    setIsTouched(true);
  }

  return {
    heights,
    isTouched,
    /** Column of the highest point, or `null` when nothing stands out yet. */
    peak: isTouched ? findPeak(heights) : null,
    pointerHandlers: {
      onPointerDown: (event: PointerEvent<HTMLElement>) => {
        if (isLocked) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        lastColumn.current = null;
        draw(event);
      },
      onPointerMove: (event: PointerEvent<HTMLElement>) => {
        if (!isLocked && event.currentTarget.hasPointerCapture(event.pointerId)) draw(event);
      },
    },
    handleKeyDown: (event: KeyboardEvent, column: number) => {
      const change = KEY_CHANGES[event.key];
      if (!change || isLocked) return;
      event.preventDefault();
      setHeights((previous) =>
        previous.map((height, index) =>
          index === column ? Math.min(1, Math.max(0, height + change)) : height
        )
      );
      setIsTouched(true);
    },
  };
}

function findPeak(heights: number[]): number | null {
  const max = Math.max(...heights);
  return heights.filter((height) => height === max).length === 1 ? heights.indexOf(max) : null;
}
