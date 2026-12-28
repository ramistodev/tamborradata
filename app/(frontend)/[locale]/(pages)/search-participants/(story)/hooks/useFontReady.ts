import { useEffect, useState } from 'react';

/** A slow network must not keep anyone out: after this the fallback font is used. */
const MAX_WAIT = 1500;

/** The titles are split in lines to animate them, so they need to be measured with their font. */
export function useFontReady(font: string): boolean {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const finish = () => setIsReady(true);
    const timeout = setTimeout(finish, MAX_WAIT);
    document.fonts.load(font).then(finish, finish);

    return () => clearTimeout(timeout);
  }, [font]);

  return isReady;
}
