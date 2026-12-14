import { screen } from '@testing-library/react';
import { render } from '../../../test/render';
import { EpisodeListSkeleton } from './episode-list-skeleton';

describe('EpisodeListSkeleton', () => {
  it('reserves six rows with the height of an episode', () => {
    render(<EpisodeListSkeleton />);
    const rows = screen.getAllByTestId('episode-row-skeleton');
    expect(rows).toHaveLength(6);
    expect(rows[0]).toHaveStyle({ height: '2.75rem' });
  });
});
