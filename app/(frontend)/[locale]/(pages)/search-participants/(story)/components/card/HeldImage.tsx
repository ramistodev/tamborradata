import { useTranslations } from 'next-intl';
import { Button } from '../../../../../components/ui';
import { useStoryDialog } from '../../hooks/useStoryDialog';

interface HeldImageProps {
  src: string;
  alt: string;
  onClose: () => void;
}

/** The card as an image of the page, to be saved in Photos by holding the finger on it. */
export function HeldImage({ src, alt, onClose }: HeldImageProps) {
  const t = useTranslations('Search.story');
  const { dialogRef, close } = useStoryDialog();

  return (
    <dialog
      ref={dialogRef}
      aria-label={alt}
      // Closing or touching it must not reach the story, which would close or go on too
      onClose={(event) => {
        event.stopPropagation();
        onClose();
      }}
      onClick={(event) => event.stopPropagation()}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none cursor-default border-0 bg-bg p-0 text-text"
    >
      <div className="flex h-full flex-col items-center justify-center gap-5 p-5 text-center">
        <p className="max-w-xs text-lg text-balance">{t('card.hold')}</p>
        {/* eslint-disable-next-line @next/next/no-img-element -- made in the browser */}
        <img src={src} alt={alt} className="min-h-0 rounded-2xl object-contain" />
        <Button variant="ghost" onClick={close}>
          {t('close')}
        </Button>
      </div>
    </dialog>
  );
}
