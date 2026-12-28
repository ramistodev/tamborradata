import { useTranslations } from 'next-intl';
import type { StoryCard } from '@/app/types/api/story.types';
import { Button } from '../../../../../components/ui';
import { useCardActions } from '../../hooks/useCardActions';
import { isMobile } from '../../utils/device';
import { OpenedCardDialog } from './OpenedCardDialog';

/** What the chosen card is about, and the button to take it. */
export function CardActions({ card }: { card: StoryCard }) {
  const t = useTranslations('Search.story.card');
  const { hasFailed, opened, closeOpened, takeCard } = useCardActions(card);

  return (
    <div data-enter className="flex flex-col items-center gap-3 text-center">
      {/* The notice takes the place of the name, so nothing moves */}
      <p aria-live="polite" className="grid min-h-10 place-items-center text-sm text-balance">
        {t(hasFailed ? 'failed' : card.id)}
      </p>
      {/* The story only exists in the browser, so the device is already known */}
      <Button onClick={takeCard} className="w-full max-w-xs">
        {t(isMobile() ? 'share' : 'download')}
      </Button>
      {opened && <OpenedCardDialog {...opened} alt={card.headline} onClose={closeOpened} />}
    </div>
  );
}
