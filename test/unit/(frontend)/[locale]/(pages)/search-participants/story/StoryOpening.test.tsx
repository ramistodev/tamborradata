import { beforeEach, describe, expect, it, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { StoryOpening } from '@/app/(frontend)/[locale]/(pages)/search-participants/(story)/components/StoryOpening';
import { messagesByLocale } from '@/test/helpers/messages';
import { renderWithIntl, setupUser } from '@/test/helpers/renderWithIntl';

vi.mock('@/app/(frontend)/[locale]/(pages)/search-participants/(story)/story-fonts', () => ({
  anybody: { variable: 'anybody', style: { fontFamily: 'Any' } },
}));

const t = messagesByLocale.es.Search.story;
const totals = { totalParticipations: 9848, startYear: 2008, endYear: 2026, editionsCount: 16 };

beforeEach(() => {
  document.documentElement.lang = 'es';
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('reduce'),
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    }
  );
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({} as never);
});

describe('StoryOpening', () => {
  it('tells the total and the part of the person, and waits for the story to go on', async () => {
    const user = setupUser();
    const onFinish = vi.fn();
    const renderOpening = (isReady: boolean) => (
      <StoryOpening
        totals={totals}
        years={[2018, 2019]}
        isReady={isReady}
        onFinish={onFinish}
        onClose={vi.fn()}
      />
    );
    const { rerender } = renderWithIntl(renderOpening(false));

    expect(screen.getByText('9.848')).toBeInTheDocument();
    // Anywhere on the screen, not only on the drum
    await user.click(screen.getByText('9.848'));
    expect(screen.getByText('Dos son tuyas, 2018 y 2019')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: t.opening.tap }));
    expect(screen.getByRole('button', { name: t.opening.waiting })).toBeInTheDocument();
    expect(onFinish).not.toHaveBeenCalled();

    rerender(renderOpening(true));
    expect(onFinish).toHaveBeenCalledOnce();
  });
});
