import { useCallback, useEffect, useRef, useState } from 'react';
import type { StoryCard } from '@/app/types/api/story.types';
import { createCardFile } from '../utils/card/createCardFile';
import { isAppleMobile, isMobile } from '../utils/device';
import { downloadFile, openShareMenu, readAsDataUrl } from '../utils/fileActions';

/** A card shown on its own, to decide what to do with it. */
export interface OpenedCard {
  file: File;
  src: string;
}

/** Time without choosing another card before preparing the image of this one. */
const PREPARE_DELAY = 300;

/**
 * Takes a card out of the page. A computer downloads it. An iPhone opens its menu, which also saves
 * it in Photos. The one of Android only shares, so there the card is opened to choose.
 */
export function useCardActions(card: StoryCard) {
  const [hasFailed, setHasFailed] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [opened, setOpened] = useState<OpenedCard | null>(null);
  const image = useRef<{ card: StoryCard; file: Promise<File> } | null>(null);

  const getFile = useCallback((): Promise<File> => {
    if (image.current?.card !== card) image.current = { card, file: createCardFile(card) };
    return image.current.file;
  }, [card]);

  // Before it is asked for: the browser only opens its menu right after the touch
  useEffect(() => {
    const timer = setTimeout(() => {
      getFile().catch(() => {
        // It is tried again when it is asked for
        image.current = null;
      });
    }, PREPARE_DELAY);
    return () => clearTimeout(timer);
  }, [getFile]);

  async function takeCard() {
    if (isBusy) return;
    setIsBusy(true);
    setHasFailed(false);
    try {
      const file = await getFile();
      if (!isMobile()) {
        downloadFile(file);
        return;
      }
      if (isAppleMobile() && (await openShareMenu(file))) return;

      setOpened({ file, src: await readAsDataUrl(file) });
    } catch {
      image.current = null;
      setHasFailed(true);
    } finally {
      setIsBusy(false);
    }
  }

  return { hasFailed, opened, closeOpened: () => setOpened(null), takeCard };
}
