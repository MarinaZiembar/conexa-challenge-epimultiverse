import { screen, within } from '@testing-library/react';
import { axe } from '../../../test/axe';
import { render } from '../../../test/render';
import { EpisodeList } from './episode-list';

const episodes = [1, 2, 3].map((id) => ({
  id,
  code: `S01E0${id}`,
  name: `Episode ${id}`,
  airDate: 'December 2, 2013',
}));

describe('EpisodeList', () => {
  it('lists every episode in a focusable, labelled region', () => {
    render(<EpisodeList episodes={episodes} label="Episodios de Rick" />);
    const region = screen.getByRole('region', { name: 'Episodios de Rick' });
    expect(region).toHaveAttribute('tabindex', '0');
    expect(
      within(region)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual([
      'S01E01Episode 12 de diciembre de 2013',
      'S01E02Episode 22 de diciembre de 2013',
      'S01E03Episode 32 de diciembre de 2013',
    ]);
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<EpisodeList episodes={episodes} label="Episodios de Rick" />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
