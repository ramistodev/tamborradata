import { useEffect, useRef } from 'react';

/** Opens the dialog as soon as it is mounted and keeps the page still behind it. */
export function useStoryDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;

    if (dialog && !dialog.open) dialog.showModal();
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return { dialogRef, close: () => dialogRef.current?.close() };
}
