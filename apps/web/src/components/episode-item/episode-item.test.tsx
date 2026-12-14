import { screen } from '@testing-library/react';
import { axe } from '../../../test/axe';
import { render } from '../../../test/render';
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
    expect(item).toHaveTextContent('2 de diciembre de 2013');
  });

  it('formats the air date in English', () => {
    render(
      <ul>
        <EpisodeItem
          episode={{ id: 1, code: 'S01E01', name: 'Pilot', airDate: 'December 2, 2013' }}
        />
      </ul>,
      { locale: 'en' },
    );
    expect(screen.getByText('December 2, 2013')).toHaveAttribute('datetime', '2013-12-02');
  });

  it('shows the raw air date when it cannot be read', () => {
    render(
      <ul>
        <EpisodeItem episode={{ id: 1, code: 'S01E01', name: 'Pilot', airDate: 'sometime' }} />
      </ul>,
    );
    expect(screen.getByRole('listitem')).toHaveTextContent('sometime');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <ul>
        <EpisodeItem
          episode={{ id: 1, code: 'S01E01', name: 'Pilot', airDate: 'December 2, 2013' }}
        />
      </ul>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
