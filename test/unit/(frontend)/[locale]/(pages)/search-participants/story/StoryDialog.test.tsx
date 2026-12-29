import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { OpenedCardDialog } from '@/app/(frontend)/[locale]/(pages)/search-participants/(story)/components/card/OpenedCardDialog';
import { StoryDialog } from '@/app/(frontend)/[locale]/(pages)/search-participants/(story)/components/StoryDialog';
import { useStoryQuery } from '@/app/(frontend)/[locale]/hooks/query/useStoryQuery';
import { NotFoundError, RateLimitedError } from '@/app/(frontend)/[locale]/lib/errors';
import type { StoryLink } from '@/app/types/api/participants.types';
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

const link: StoryLink = { nameKeys: ['ane'], years: [2027], possible: null };

function renderWithError(error: Error) {
  vi.mocked(useStoryQuery).mockReturnValue({
    data: undefined,
    error,
    isFetching: false,
    refetch: vi.fn(),
  } as unknown as ReturnType<typeof useStoryQuery>);
  renderWithIntl(<StoryDialog nameKey="ane" schoolKey="a" link={link} onClose={vi.fn()} />);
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

  it.each([
    ['yes', true],
    ['no', false],
  ] as const)('waits for the answer about the possible editions: %s', async (answer, expected) => {
    vi.mocked(useStoryQuery).mockReturnValue({
      data: undefined,
      error: null,
      isFetching: true,
      refetch: vi.fn(),
    } as unknown as ReturnType<typeof useStoryQuery>);
    const { user } = renderWithIntl(
      <StoryDialog
        nameKey="ane"
        schoolKey="a"
        link={{ ...link, possible: { name: 'Ane Garcia', nameKey: 'ane garcia', years: [2025] } }}
        onClose={vi.fn()}
      />
    );

    expect(screen.getByRole('heading', { name: '¿Eres también Ane Garcia?' })).toBeInTheDocument();
    expect(useStoryQuery).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: t.possible[answer] }));
    expect(useStoryQuery).toHaveBeenLastCalledWith('ane', 'a', expected);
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
