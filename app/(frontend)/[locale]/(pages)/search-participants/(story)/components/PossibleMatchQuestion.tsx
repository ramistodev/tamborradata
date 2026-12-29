import { useFormatter, useTranslations } from 'next-intl';
import type { PossibleMatch } from '@/app/types/api/participants.types';
import { Button } from '../../../../components/ui';
import { Icons } from '../../../../components/Icons';
import { nightColors } from '../utils/tones';
import { Drum } from './Drum';

interface PossibleMatchQuestionProps {
  match: PossibleMatch;
  onAnswer: (isMine: boolean) => void;
  onClose: () => void;
}

/** Asked before the story starts, as only the person knows whether those editions are theirs. */
export function PossibleMatchQuestion({ match, onAnswer, onClose }: PossibleMatchQuestionProps) {
  const t = useTranslations('Search.story');
  const format = useFormatter();
  const years = format.list(match.years.map(String));

  return (
    <div style={nightColors} className="flex h-full flex-col bg-bg text-text">
      <header className="flex items-center justify-between px-4 pt-4">
        <p className="font-bold">Tamborradata Story</p>
        <button
          type="button"
          aria-label={t('close')}
          onClick={onClose}
          className="grid size-11 cursor-pointer place-items-center rounded-full"
        >
          <Icons.CloseIcon />
        </button>
      </header>
      <div className="m-auto flex w-full max-w-lg flex-col items-center gap-6 p-5 text-center [@media(max-height:780px)]:gap-4">
        <Drum className="w-24 [@media(max-height:780px)]:w-16" />
        <h2 className="w-full story-display text-3xl text-balance wrap-break-word sm:text-5xl">
          {t('possible.title', { name: match.name })}
        </h2>
        <p className="text-lg text-pretty">{t('possible.text', { years })}</p>
        <div className="flex w-full max-w-xs flex-col gap-3">
          <Button onClick={() => onAnswer(true)}>{t('possible.yes')}</Button>
          <Button variant="ghost" onClick={() => onAnswer(false)}>
            {t('possible.no')}
          </Button>
        </div>
      </div>
    </div>
  );
}
