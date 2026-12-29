import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, screen, within } from '@testing-library/react';
import { StoryPlayer } from '@/app/(frontend)/[locale]/(pages)/search-participants/(story)/components/StoryPlayer';
import { drawCard } from '@/app/(frontend)/[locale]/(pages)/search-participants/(story)/utils/card/drawCard';
import {
  cardArtTypes,
  cardIds,
  questionInputTypes,
  storyContentTypes,
  type StoryCard,
  type StoryResponse,
} from '@/app/types/api/story.types';
import { installDialogStubs } from '@/test/helpers/dialog';
import { messagesByLocale } from '@/test/helpers/messages';
import { renderWithIntl, setupUser } from '@/test/helpers/renderWithIntl';

vi.mock(
  '@/app/(frontend)/[locale]/(pages)/search-participants/(story)/utils/card/drawCard',
  async (original) => ({ ...(await original<object>()), drawCard: vi.fn() })
);

vi.mock('@/app/(frontend)/[locale]/config/fonts', () => ({
  spaceGrotesk: { style: { fontFamily: 'Space' } },
}));
vi.mock('@/app/(frontend)/[locale]/(pages)/search-participants/(story)/story-fonts', () => ({
  anybody: { variable: 'anybody', style: { fontFamily: 'Any' } },
}));

const t = messagesByLocale.es.Search.story;

const cards: StoryCard[] = [
  {
    id: cardIds.name,
    signature: { parts: ['Ane Garcia', 'Santo'], years: '2018' },
    headline: 'Ane ha sonado 3 veces',
    sticker: null,
    facts: [],
    art: { type: cardArtTypes.drum, name: 'Ane', points: [], hasBefore: false, hasAfter: false },
  },
  {
    id: cardIds.surnames,
    signature: { parts: ['Ane Garcia', 'Santo'], years: '2018' },
    headline: 'Garcia ha sonado 9 veces',
    sticker: null,
    facts: [],
    art: { type: cardArtTypes.duel, sides: [], hasBefore: false, hasAfter: false },
  },
];

const story: StoryResponse = {
  person: {
    name: 'Ane',
    surnames: ['Garcia'],
    school: { canonicalName: 'Ikastola Test', schoolKey: 'test' },
    years: [2019],
  },
  scenes: [
    { id: 'intro', title: 'Hola, Ane', text: null, content: { type: storyContentTypes.message } },
    {
      id: 'question',
      title: '¿Qué puesto?',
      text: null,
      content: {
        type: storyContentTypes.question,
        answer: '4',
        feedback: { correct: 'Acertaste', almost: null, wrong: 'Era el 4' },
        input: {
          type: questionInputTypes.options,
          options: ['4', '9', '15'].map((value) => ({ value, label: value })),
        },
      },
    },
  ],
  cards,
  anonymousCards: cards.map((card) => ({ ...card, headline: `${card.headline}, sin más` })),
};

beforeEach(() => {
  window.sessionStorage.clear();
  // Without motion every step is immediate
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('reduce'),
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    setTransform: vi.fn(),
  } as never);
  Object.defineProperty(document, 'fonts', {
    configurable: true,
    value: { load: () => Promise.resolve([]) },
  });
});

describe('StoryPlayer', () => {
  it('asks, locks the first answer and keeps it when going back', async () => {
    const user = setupUser();
    renderWithIntl(<StoryPlayer story={story} onClose={vi.fn()} />);

    expect(screen.getByRole('heading', { name: 'Hola, Ane' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: t.next }));
    expect(screen.getByRole('button', { name: t.skip })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '9' }));
    expect(screen.getByText('Era el 4')).toBeInTheDocument();
    // The rest of the options are now a part of the screen like any other
    await user.click(screen.getByRole('button', { name: '4' }));
    expect(screen.getByRole('heading', { name: t.card.title })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: t.back }));
    expect(screen.getByText('Era el 4')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: t.back }));
    await user.click(screen.getByRole('button', { name: t.next }));
    expect(screen.getByText('Era el 4')).toBeInTheDocument();
  });

  it('moves with the arrows and lets skip a question', async () => {
    const user = setupUser();
    renderWithIntl(<StoryPlayer story={story} onClose={vi.fn()} />);

    // Nothing has the focus, as after a scene with the focused button goes away
    await user.keyboard('{ArrowRight}{ArrowRight}');
    expect(screen.getByRole('heading', { name: t.card.title })).toBeInTheDocument();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('heading', { name: '¿Qué puesto?' })).toBeInTheDocument();
  });

  it('goes on by touching anywhere, but not in a question without an answer', async () => {
    const user = setupUser();
    renderWithIntl(<StoryPlayer story={story} onClose={vi.fn()} />);

    await user.click(screen.getByRole('heading', { name: 'Hola, Ane' }));
    const question = screen.getByRole('heading', { name: '¿Qué puesto?' });
    await user.click(question);
    expect(question).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '9' }));
    expect(question).toBeInTheDocument();
    await user.click(question);
    expect(screen.getByRole('heading', { name: t.card.title })).toBeInTheDocument();
  });

  it('goes on by itself three seconds after an answer, but not when coming back', () => {
    vi.useFakeTimers();
    renderWithIntl(<StoryPlayer story={story} onClose={vi.fn()} />);
    const wait = (time: number) => act(() => vi.advanceTimersByTime(time));

    fireEvent.click(screen.getByRole('button', { name: t.next }));
    wait(10_000);
    fireEvent.click(screen.getByRole('button', { name: '4' }));
    wait(2900);
    expect(screen.getByText('Acertaste')).toBeInTheDocument();
    wait(200);
    expect(screen.getByRole('heading', { name: t.card.title })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: t.back }));
    wait(10_000);
    expect(screen.getByText('Acertaste')).toBeInTheDocument();
    vi.useRealTimers();
  });

  it('remembers the answers when the story is opened again, only for the same question', async () => {
    const user = setupUser();
    const { unmount } = renderWithIntl(<StoryPlayer story={story} onClose={vi.fn()} />);
    await user.click(screen.getByRole('button', { name: t.next }));
    await user.click(screen.getByRole('button', { name: '9' }));
    unmount();

    const again = renderWithIntl(<StoryPlayer story={story} onClose={vi.fn()} />);
    await user.click(screen.getByRole('button', { name: t.next }));
    expect(screen.getByText('Era el 4')).toBeInTheDocument();
    again.unmount();

    const [intro, question] = story.scenes;
    const other = { ...story, scenes: [intro, { ...question, title: '¿Y en 2020?' }] };
    renderWithIntl(<StoryPlayer story={other} onClose={vi.fn()} />);
    await user.click(screen.getByRole('button', { name: t.next }));
    expect(screen.queryByText('Era el 4')).not.toBeInTheDocument();
  });

  it('answers the versus from any of its halves', async () => {
    const user = setupUser();
    const versus: StoryResponse['scenes'][number] = {
      id: 'versus',
      title: '¿Cuál se repite más?',
      text: null,
      content: {
        type: storyContentTypes.question,
        answer: 'lasa',
        feedback: { correct: 'Acertaste', almost: null, wrong: 'Es Lasa' },
        input: {
          type: questionInputTypes.versus,
          options: [
            { value: 'lasa', label: 'Lasa' },
            { value: 'garcia', label: 'Garcia' },
          ],
        },
      },
    };
    renderWithIntl(<StoryPlayer story={{ ...story, scenes: [versus] }} onClose={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Garcia' }));
    expect(screen.getByText('Es Lasa')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: t.next })).toBeInTheDocument();
  });

  describe('cards', () => {
    const [, surnames] = story.cards;
    const renderCards = () =>
      renderWithIntl(<StoryPlayer story={{ ...story, scenes: [] }} onClose={vi.fn()} />);

    beforeEach(() => {
      vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((callback) =>
        callback(new Blob(['card'], { type: 'image/png' }))
      );
    });

    it('draws all of them and downloads only the chosen one', async () => {
      const user = setupUser();
      const downloads: string[] = [];
      vi.stubGlobal(
        'URL',
        class extends URL {
          static createObjectURL = () => 'blob:card';
          static revokeObjectURL = () => {};
        }
      );
      vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
        this: HTMLAnchorElement
      ) {
        downloads.push(this.download);
      });
      renderCards();
      await vi.waitFor(() => expect(drawCard).toHaveBeenCalledTimes(2));

      await user.click(screen.getByRole('button', { name: new RegExp(surnames.headline) }));
      expect(screen.getByRole('button', { pressed: true })).toHaveAccessibleName(
        new RegExp(surnames.headline)
      );
      await user.click(screen.getByRole('button', { name: t.card.download }));
      await vi.waitFor(() => expect(downloads).toEqual(['tamborradata-surnames.png']));
    });

    it('changes to the anonymous ones, which are not the first ones shown', async () => {
      const user = setupUser();
      renderCards();
      const checkbox = screen.getByRole('checkbox', { name: t.card.anonymous });

      expect(checkbox).not.toBeChecked();
      expect(screen.queryByRole('button', { name: /sin más/ })).not.toBeInTheDocument();
      await user.click(checkbox);
      expect(screen.getAllByRole('button', { name: /sin más/ })).toHaveLength(2);
      await user.click(checkbox);
      expect(screen.queryByRole('button', { name: /sin más/ })).not.toBeInTheDocument();
    });

    const setDevice = (userAgent: string) =>
      vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent);
    const spyOnDownloads = () =>
      vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    it('opens the menu of an iPhone, which also saves the image', async () => {
      const user = setupUser();
      const downloads = spyOnDownloads();
      const share = vi.fn().mockRejectedValue(new DOMException('closed', 'AbortError'));
      setDevice('iPhone');
      Object.assign(navigator, { canShare: () => true, share });
      renderCards();

      expect(screen.queryByRole('button', { name: t.card.download })).not.toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: t.card.share }));
      await vi.waitFor(() => expect(share).toHaveBeenCalledOnce());
      expect(share.mock.lastCall![0].files[0].name).toBe('tamborradata-name.png');
      // Closing the menu is not a failure
      expect(screen.queryByText(t.card.failed)).not.toBeInTheDocument();
      expect(downloads).not.toHaveBeenCalled();
    });

    it('lets choose between saving and sharing on Android', async () => {
      installDialogStubs();
      const user = setupUser();
      const downloads = spyOnDownloads();
      const share = vi.fn().mockResolvedValue(undefined);
      vi.stubGlobal(
        'URL',
        class extends URL {
          static createObjectURL = () => 'blob:card';
          static revokeObjectURL = () => {};
        }
      );
      setDevice('Android');
      Object.assign(navigator, { canShare: () => true, share });
      renderCards();
      const open = async () => {
        await user.click(screen.getByRole('button', { name: t.card.share }));
        return within(await screen.findByRole('dialog'));
      };

      await user.click((await open()).getByRole('button', { name: t.card.save }));
      expect(downloads).toHaveBeenCalledOnce();
      expect(share).not.toHaveBeenCalled();
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

      await user.click((await open()).getByRole('button', { name: t.card.share }));
      expect(share).toHaveBeenCalledOnce();
      expect(downloads).toHaveBeenCalledOnce();
      await vi.waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    });

    it('does not open the menu on a computer, even if it has one', async () => {
      const user = setupUser();
      const downloads = spyOnDownloads();
      const share = vi.fn();
      vi.stubGlobal(
        'URL',
        class extends URL {
          static createObjectURL = () => 'blob:card';
          static revokeObjectURL = () => {};
        }
      );
      Object.assign(navigator, { canShare: () => true, share });
      renderCards();

      expect(screen.queryByRole('button', { name: t.card.share })).not.toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: t.card.download }));
      await vi.waitFor(() => expect(downloads).toHaveBeenCalledOnce());
      expect(share).not.toHaveBeenCalled();
    });

    it('shows the image to be held on an iPhone without the menu', async () => {
      installDialogStubs();
      const user = setupUser();
      const downloads = spyOnDownloads();
      setDevice('iPhone');
      Object.assign(navigator, { canShare: undefined });
      renderCards();

      await user.click(screen.getByRole('button', { name: t.card.share }));
      expect(await screen.findByText(t.card.hold)).toBeInTheDocument();
      expect(screen.getByRole('img', { name: story.cards[0].headline })).toHaveAttribute(
        'src',
        expect.stringMatching(/^data:image/)
      );
      expect(downloads).not.toHaveBeenCalled();
    });

    it('says it when the card cannot be prepared', async () => {
      const user = setupUser();
      vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((callback) =>
        callback(null)
      );
      renderCards();

      await user.click(screen.getByRole('button', { name: t.card.download }));
      expect(await screen.findByText(t.card.failed)).toBeInTheDocument();
    });
  });

  it('starts from zero, without the answers', async () => {
    const user = setupUser();
    renderWithIntl(<StoryPlayer story={story} onClose={vi.fn()} />);
    await user.click(screen.getByRole('button', { name: t.next }));
    await user.click(screen.getByRole('button', { name: '9' }));
    await user.click(screen.getByRole('button', { name: t.next }));

    await user.click(screen.getByRole('button', { name: t.restart }));
    await user.click(screen.getByRole('button', { name: t.next }));
    expect(screen.queryByText('Era el 4')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: t.skip })).toBeInTheDocument();
  });

  it('closes from its button', async () => {
    const onClose = vi.fn();
    const user = setupUser();
    const { container } = renderWithIntl(<StoryPlayer story={story} onClose={onClose} />);

    await user.click(within(container).getByRole('button', { name: t.close }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
