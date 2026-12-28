import { useTranslations } from 'next-intl';
import type { StoryCard } from '@/app/types/api/story.types';
import { Button } from '../../../../../components/ui';
import { useCardActions } from '../../hooks/useCardActions';
import { HeldImage } from './HeldImage';

/** What the chosen card gives away, and what can be done with it. */
export function CardActions({ card }: { card: StoryCard }) {
  const t = useTranslations('Search.story.card');
  const { notice, heldImage, closeHeldImage, download, share } = useCardActions(card);

  return (
    <div data-enter className="flex flex-col items-center gap-3 text-center">
      {/* The notice takes the place of the name, so nothing moves */}
      <p aria-live="polite" className="grid min-h-10 place-items-center text-sm text-balance">
        {notice ? t(`notices.${notice}`) : t(card.id)}
      </p>
      <div className="grid w-full max-w-xs grid-cols-2 gap-3">
        <Button onClick={download}>{t('download')}</Button>
        <Button variant="ghost" onClick={share}>
          {t('share')}
        </Button>
      </div>
      {heldImage && <HeldImage src={heldImage} alt={card.headline} onClose={closeHeldImage} />}
    </div>
  );
}
