import { useState } from 'react';
import type { StoryCard } from '@/app/types/api/story.types';
import { createCardFile } from '../utils/card/createCardFile';

export const cardNotices = {
  copied: 'copied',
  shareFailed: 'shareFailed',
  downloadFailed: 'downloadFailed',
} as const;

export type CardNotice = (typeof cardNotices)[keyof typeof cardNotices];

/** Some browsers are still reading the file after the click. */
const URL_LIFETIME = 60_000;

/** Saves or shares a card. `notice` is what the person has to know about it, if anything. */
export function useCardActions(card: StoryCard) {
  const [notice, setNotice] = useState<CardNotice | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  async function run(action: (file: File) => Promise<CardNotice | null>, failed: CardNotice) {
    if (isBusy) return;
    setIsBusy(true);
    setNotice(null);
    try {
      setNotice(await action(await createCardFile(card)));
    } catch {
      setNotice(failed);
    } finally {
      setIsBusy(false);
    }
  }

  return {
    notice,
    download: () => run(saveFile, cardNotices.downloadFailed),
    share: () => run(shareFile, cardNotices.shareFailed),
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

/** With the menu of the device. Where it does not take images, the card is copied to be pasted. */
async function shareFile(file: File): Promise<CardNotice | null> {
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
    } catch (error) {
      // Closing the menu is not a failure
      if (!(error instanceof DOMException && error.name === 'AbortError')) throw error;
    }
    return null;
  }

  await navigator.clipboard.write([new ClipboardItem({ [file.type]: file })]);
  return cardNotices.copied;
}
