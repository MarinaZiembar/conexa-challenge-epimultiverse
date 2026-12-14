import { render, screen, within } from '@testing-library/react';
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
      'S01E01Episode 1December 2, 2013',
      'S01E02Episode 2December 2, 2013',
      'S01E03Episode 3December 2, 2013',
    ]);
  });
});
