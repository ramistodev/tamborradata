import { useCallback, useEffect, useRef, useState } from 'react';
import type { StoryCard } from '@/app/types/api/story.types';
import { createCardFile } from '../utils/card/createCardFile';
import { isAppleMobile } from '../utils/isAppleMobile';

export const cardNotices = {
  copied: 'copied',
  saveImage: 'saveImage',
  shareFailed: 'shareFailed',
  downloadFailed: 'downloadFailed',
} as const;

export type CardNotice = (typeof cardNotices)[keyof typeof cardNotices];

/** Some browsers are still reading the file after the click. */
const URL_LIFETIME = 60_000;

/** Time without choosing another card before preparing the image of this one. */
const PREPARE_DELAY = 300;

/** Saves or shares a card. `notice` is what the person has to know about it, if anything. */
export function useCardActions(card: StoryCard) {
  const [notice, setNotice] = useState<CardNotice | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  /** The image itself, to be saved by holding the finger on it. */
  const [heldImage, setHeldImage] = useState<string | null>(null);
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

  async function run(action: (file: File) => Promise<CardNotice | null>, failed: CardNotice) {
    if (isBusy) return;
    setIsBusy(true);
    setNotice(null);
    try {
      setNotice(await action(await getFile()));
    } catch {
      image.current = null;
      setNotice(failed);
    } finally {
      setIsBusy(false);
    }
  }

  /**
   * An iPhone leaves the downloads of a website in Files. Only its own menus can put an image in
   * Photos: the one to share or, where the browser does not have it, the one of the image.
   */
  async function openAppleMenu(file: File): Promise<null> {
    try {
      if (canShareFile(file)) await openShareMenu(file);
      else setHeldImage(await readAsDataUrl(file));
    } catch {
      setHeldImage(await readAsDataUrl(file));
    }
    return null;
  }

  async function saveCard(file: File): Promise<null> {
    if (!isAppleMobile()) return saveFile(file);

    // It is read while the menu is open
    if (canShareFile(file)) setNotice(cardNotices.saveImage);
    return openAppleMenu(file);
  }

  const shareCard = (file: File) => (isAppleMobile() ? openAppleMenu(file) : shareFile(file));

  return {
    notice,
    heldImage,
    closeHeldImage: () => setHeldImage(null),
    download: () => run(saveCard, cardNotices.downloadFailed),
    share: () => run(shareCard, cardNotices.shareFailed),
  };
}

async function saveFile(file: File): Promise<null> {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  link.hidden = true;
  // Inside the page, as not every browser follows a loose link
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), URL_LIFETIME);

  return null;
}

/** Not the address of a blob: some browsers of the iPhone cannot save an image from one. */
const readAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

/** With the menu of the device. Where it does not take images, the card is copied to be pasted. */
async function shareFile(file: File): Promise<CardNotice | null> {
  if (canShareFile(file)) {
    await openShareMenu(file);
    return null;
  }

  await navigator.clipboard.write([new ClipboardItem({ [file.type]: file })]);
  return cardNotices.copied;
}

const canShareFile = (file: File): boolean => navigator.canShare?.({ files: [file] }) ?? false;

/** Only the image: with a text next to it, some apps do not take it as a photo. */
async function openShareMenu(file: File): Promise<void> {
  try {
    await navigator.share({ files: [file] });
  } catch (error) {
    // Closing the menu is not a failure
    if (!(error instanceof DOMException && error.name === 'AbortError')) throw error;
  }
}
