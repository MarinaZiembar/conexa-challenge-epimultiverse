import { render, screen } from '@testing-library/react';
import { EpisodeItem } from './episode-item';

describe('EpisodeItem', () => {
  it('shows the code, name and air date of the episode', () => {
    render(
      <ul>
        <EpisodeItem
          episode={{ id: 1, code: 'S01E01', name: 'Pilot', airDate: 'December 2, 2013' }}
        />
      </ul>,
    );
    const item = screen.getByRole('listitem');
    expect(item).toHaveTextContent('S01E01');
    expect(item).toHaveTextContent('Pilot');
    expect(item).toHaveTextContent('December 2, 2013');
  });
});
