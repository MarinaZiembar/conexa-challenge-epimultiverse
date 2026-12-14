import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from '../../../test/axe';
import { render } from '../../../test/render';
import { EpisodeSection, type EpisodeSectionProps } from './episode-section';
import type { Episode } from '@/features/episodes';

const makeEpisode = (id: number): Episode => ({
  id,
  code: `S01E0${id}`,
  name: `Episode ${id}`,
  airDate: 'December 2, 2013',
});

const setupSection = (props: Partial<EpisodeSectionProps> = {}) => {
  const onRetry = jest.fn();
  render(
    <EpisodeSection
      variant="onlyA"
      title="Sólo Rick"
      episodes={[makeEpisode(1), makeEpisode(2)]}
      status="success"
      emptyMessage="Rick no tiene episodios sin Morty"
      onRetry={onRetry}
      {...props}
    />,
  );
  return onRetry;
};

describe('EpisodeSection', () => {
  it('is a region named by its title that lists the episodes with a counter', () => {
    setupSection();
    expect(screen.getByRole('region', { name: 'Sólo Rick' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('announces the amount of episodes', () => {
    setupSection({ episodes: [makeEpisode(1)] });
    expect(screen.getByText('Sólo Rick: 1 episodio')).toHaveAttribute('aria-live', 'polite');
  });

  it('shows skeletons and is busy while loading', () => {
    setupSection({ status: 'loading', episodes: [] });
    expect(screen.getByRole('region', { name: 'Sólo Rick' })).toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('shows the empty message when there are no episodes', () => {
    setupSection({ episodes: [] });
    expect(
      screen.getByRole('heading', { name: 'Rick no tiene episodios sin Morty' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Sólo Rick: 0 episodios')).toBeInTheDocument();
  });

  it('shows an error with a retry button', async () => {
    const onRetry = setupSection({ status: 'error', episodes: [] });
    expect(
      screen.getByRole('heading', { name: 'No pudimos cargar los episodios' }),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('highlights the shared section', () => {
    setupSection({ variant: 'shared', title: 'Rick y Morty' });
    expect(screen.getByRole('region', { name: 'Rick y Morty' })).toHaveClass(
      'episode-section--shared',
    );
  });

  it.each(['success', 'loading', 'offline', 'error'] as const)(
    'has no accessibility violations while %s',
    async (status) => {
      const { container } = render(
        <EpisodeSection
          variant="shared"
          title="Rick y Morty"
          episodes={status === 'success' ? [makeEpisode(1)] : []}
          status={status}
          emptyMessage="Nunca coincidieron"
          onRetry={jest.fn()}
        />,
      );
      expect(await axe(container)).toHaveNoViolations();
    },
  );

  it('shows the offline notice while offline without data', () => {
    setupSection({ status: 'offline', episodes: [] });
    expect(screen.getByRole('status')).toHaveTextContent(
      'Esta página todavía no está disponible sin conexión',
    );
  });
});
