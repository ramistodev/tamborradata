import { describe, expect, it } from 'vitest';
import { screen } from '@testing-library/react';
import { RichText } from '@/app/(frontend)/[locale]/(pages)/articles/components/blocks/RichText';
import { renderWithIntl } from '@/test/helpers/renderWithIntl';

describe('RichText', () => {
  it('renders bold, accent and the text around them', () => {
    const { container } = renderWithIntl(<RichText text="Uno **dos** y *tres*." />);

    expect(container).toHaveTextContent('Uno dos y tres.');
    expect(container.querySelector('strong')).toHaveTextContent('dos');
    expect(container.querySelector('em')).toHaveTextContent('tres');
  });

  it('links to another page of the website', () => {
    const { container } = renderWithIntl(
      <RichText text="Entra en el [buscador](/search-participants)." />
    );

    expect(container).toHaveTextContent('Entra en el buscador.');
    expect(screen.getByRole('link', { name: 'buscador' })).toHaveAttribute(
      'href',
      '/search-participants'
    );
  });

  it('does not link to other websites', () => {
    renderWithIntl(<RichText text="[fuera](https://example.com)" />);

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
