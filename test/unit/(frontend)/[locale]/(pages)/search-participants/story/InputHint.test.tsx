import { screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { RangeInputView } from '@/app/(frontend)/[locale]/(pages)/search-participants/(story)/components/inputs/RangeInputView';
import { TapsInputView } from '@/app/(frontend)/[locale]/(pages)/search-participants/(story)/components/inputs/TapsInputView';
import { questionInputTypes } from '@/app/types/api/story.types';
import { messagesByLocale } from '@/test/helpers/messages';
import { renderWithIntl, setupUser } from '@/test/helpers/renderWithIntl';

const t = messagesByLocale.es.Search.story;

it('says that the drum can be hit until it is', async () => {
  const user = setupUser();
  const input = { type: questionInputTypes.taps, max: 12 };
  renderWithIntl(
    <TapsInputView input={input} solution="3" answer={undefined} onAnswer={vi.fn()} />
  );
  expect(screen.getByText(t.hints.tap)).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: t.hit }));
  expect(screen.queryByText(t.hints.tap)).not.toBeInTheDocument();
});

it('has no hint in an answered range', () => {
  const input = { type: questionInputTypes.range, min: 1, max: 9, start: 5, margin: 1 };
  renderWithIntl(<RangeInputView input={input} solution="3" answer="4" onAnswer={vi.fn()} />);
  expect(screen.queryByText(t.hints.slide)).not.toBeInTheDocument();
});
