import { useEffect, useEffectEvent } from 'react';

/** What already uses the arrows on its own. */
const WITH_ARROWS = 'input, select, [role="slider"]';

/**
 * Moves through the story with the arrows wherever the focus is: it is lost every time a scene with
 * the focused button goes away.
 */
export function useArrowKeys({ onNext, onBack }: { onNext: () => void; onBack?: () => void }) {
  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    // With a modifier they belong to the browser
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.target instanceof Element && event.target.closest(WITH_ARROWS)) return;
    if (event.key === 'ArrowRight') onNext();
    if (event.key === 'ArrowLeft') onBack?.();
  });

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handleKeyDown(event);
    document.addEventListener('keydown', listener);
    return () => document.removeEventListener('keydown', listener);
  }, []);
}
