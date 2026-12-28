import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { OpenedCardDialog } from '@/app/(frontend)/[locale]/(pages)/search-participants/(story)/components/card/OpenedCardDialog';
import { StoryDialog } from '@/app/(frontend)/[locale]/(pages)/search-participants/(story)/components/StoryDialog';
import { useStoryQuery } from '@/app/(frontend)/[locale]/hooks/query/useStoryQuery';
import { NotFoundError, RateLimitedError } from '@/app/(frontend)/[locale]/lib/errors';
import { messagesByLocale } from '@/test/helpers/messages';
import { renderWithIntl } from '@/test/helpers/renderWithIntl';

vi.mock('@/app/(frontend)/[locale]/hooks/query/useStoryQuery', () => ({ useStoryQuery: vi.fn() }));
vi.mock('@/app/(frontend)/[locale]/(pages)/search-participants/(story)/hooks/useFontReady', () => ({
  useFontReady: () => true,
}));
vi.mock('@/app/(frontend)/[locale]/config/fonts', () => ({
  spaceGrotesk: { style: { fontFamily: 'Space' } },
}));
vi.mock('@/app/(frontend)/[locale]/(pages)/search-participants/(story)/story-fonts', () => ({
  anybody: { variable: 'anybody', style: { fontFamily: 'Any' } },
}));

const t = messagesByLocale.es.Search.story;

function renderWithError(error: Error) {
  vi.mocked(useStoryQuery).mockReturnValue({
    data: undefined,
    error,
    isFetching: false,
    refetch: vi.fn(),
  } as unknown as ReturnType<typeof useStoryQuery>);
  renderWithIntl(<StoryDialog nameKey="ane" schoolKey="a" years={[2027]} onClose={vi.fn()} />);
}

describe('StoryDialog', () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
  });

  it('does not offer to try again when the edition is not published yet', () => {
    renderWithError(new NotFoundError());

    expect(screen.getByText(t.notReady)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: t.retry })).not.toBeInTheDocument();
  });

  it.each([
    [new Error('boom'), t.error],
    [new RateLimitedError(60), t.rateLimited],
  ])('offers to try again after %s', (error, message) => {
    renderWithError(error);

    expect(screen.getByText(message)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: t.retry })).toBeInTheDocument();
  });

  it('stays open when something inside it is closed', () => {
    const onClose = vi.fn();
    const inner = vi.fn();
    renderWithIntl(
      <dialog aria-label="story" onClose={onClose}>
        <OpenedCardDialog
          file={new File([], 'card.png')}
          src="data:image/png;base64,"
          alt="card"
          onClose={inner}
        />
      </dialog>
    );

    fireEvent(
      screen.getByRole('dialog', { name: 'card', hidden: true }),
      new Event('close', { bubbles: false })
    );
    expect(inner).toHaveBeenCalledOnce();
    expect(onClose).not.toHaveBeenCalled();
  });
});
