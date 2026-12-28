import { useTranslations } from 'next-intl';
import { Button } from '../../../../../components/ui';
import type { OpenedCard } from '../../hooks/useCardActions';
import { useStoryDialog } from '../../hooks/useStoryDialog';
import { isAppleMobile } from '../../utils/device';
import { canShareFile, downloadFile, openShareMenu } from '../../utils/fileActions';

interface OpenedCardDialogProps extends OpenedCard {
  alt: string;
  onClose: () => void;
}

/**
 * The card on its own. On Android it can be saved or shared. An iPhone only gets here without its
 * menu, and holding the finger on the image is the only way left to save it in Photos.
 */
export function OpenedCardDialog({ file, src, alt, onClose }: OpenedCardDialogProps) {
  const t = useTranslations('Search.story');
  const { dialogRef, close } = useStoryDialog();
  const isHeld = isAppleMobile();

  function save() {
    downloadFile(file);
    close();
  }

  async function share() {
    if (await openShareMenu(file)) close();
    else save();
  }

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
        <p className="max-w-xs text-lg text-balance">{t(isHeld ? 'card.hold' : 'card.choose')}</p>
        {/* eslint-disable-next-line @next/next/no-img-element -- made in the browser */}
        <img src={src} alt={alt} className="min-h-0 rounded-2xl object-contain" />
        <div className="flex w-full max-w-xs flex-col gap-3">
          {!isHeld && (
            <div className="grid auto-cols-fr grid-flow-col gap-3">
              <Button onClick={save}>{t('card.save')}</Button>
              {canShareFile(file) && <Button onClick={share}>{t('card.share')}</Button>}
            </div>
          )}
          <Button variant="ghost" onClick={close}>
            {t('close')}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
