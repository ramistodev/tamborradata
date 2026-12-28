import { useLayoutEffect, useRef } from 'react';

/**
 * Leaves the person's editions in the middle of a list that shows only a part of them, and marks the
 * edges with something hidden behind with `data-more-above` and `data-more-below`.
 */
export function useCenteredEditions<Element extends HTMLElement>() {
  const viewportRef = useRef<Element>(null);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const frame = viewport?.parentElement;
    if (!viewport || !frame) return;

    function center() {
      if (!viewport || !frame) return;
      const mine = viewport.querySelectorAll<HTMLElement>('[data-edition]:has([data-mine])');
      const first = mine[0];
      const last = mine[mine.length - 1];

      if (first && last) {
        const middle = (first.offsetTop + last.offsetTop + last.offsetHeight) / 2;
        viewport.scrollTop = middle - viewport.clientHeight / 2;
      }

      const hidden = viewport.scrollHeight - viewport.clientHeight;
      frame.toggleAttribute('data-more-above', viewport.scrollTop > 1);
      frame.toggleAttribute('data-more-below', viewport.scrollTop < hidden - 1);
    }

    center();
    // The columns change with the width
    window.addEventListener('resize', center);
    return () => window.removeEventListener('resize', center);
  }, []);

  return viewportRef;
}
