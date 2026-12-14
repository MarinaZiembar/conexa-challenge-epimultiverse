import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from '../../../test/axe';
import { makeCharacter } from '../../../test/make-character';
import { render } from '../../../test/render';
import { SlotEpisodes } from './slot-episodes';
import type { EpisodeComparisonResult } from '@/features/episodes';

const episode = (id: number) => ({
  id,
  code: `S01E0${id}`,
  name: `Episode ${id}`,
  airDate: 'December 2, 2013',
});
const rick = { ...makeCharacter(1), name: 'Rick' };
const morty = { ...makeCharacter(2), name: 'Morty' };

const comparison = (overrides: Partial<EpisodeComparisonResult> = {}): EpisodeComparisonResult => ({
  allA: [episode(1), episode(2)],
  allB: [episode(2)],
  onlyA: [episode(1)],
  shared: [episode(2)],
  onlyB: [],
  bothSelected: true,
  status: 'success',
  refetch: jest.fn(),
  ...overrides,
});

const codes = () => screen.queryAllByRole('listitem').map((item) => item.textContent?.slice(0, 6));

describe('SlotEpisodes', () => {
  it('lists every episode while the other character is missing', () => {
    render(
      <SlotEpisodes
        slot={1}
        character={rick}
        other={null}
        comparison={comparison({ bothSelected: false })}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Episodios · 2' })).toBeInTheDocument();
    expect(screen.queryByRole('group')).not.toBeInTheDocument();
    expect(codes()).toEqual(['S01E01', 'S01E02']);
  });

  it('toggles between only and all episodes when comparing', async () => {
    const { container } = render(
      <SlotEpisodes slot={1} character={rick} other={morty} comparison={comparison()} />,
    );

    expect(screen.getByRole('heading', { name: 'Sólo #1 · 1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sólo' })).toHaveAttribute('aria-pressed', 'true');
    expect(codes()).toEqual(['S01E01']);

    await userEvent.click(screen.getByRole('button', { name: 'Todos' }));
    expect(await screen.findByRole('heading', { name: 'Episodios · 2' })).toBeInTheDocument();
    expect(codes()).toEqual(['S01E01', 'S01E02']);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('explains when a character has no episodes without the other', () => {
    render(<SlotEpisodes slot={2} character={morty} other={rick} comparison={comparison()} />);
    expect(screen.getByRole('group', { name: 'Episodios de Morty' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Morty no tiene episodios sin Rick' }),
    ).toBeInTheDocument();
  });

  it.each([
    ['loading', () => expect(screen.getAllByTestId('episode-row-skeleton')).toHaveLength(6)],
    ['offline', () => expect(screen.getByRole('status')).toHaveTextContent('sin conexión')],
    [
      'error',
      () => expect(screen.getByRole('alert')).toHaveTextContent('No pudimos cargar los episodios'),
    ],
  ] as const)('shows the %s state', (status, check) => {
    render(
      <SlotEpisodes slot={1} character={rick} other={morty} comparison={comparison({ status })} />,
    );
    check();
  });

  it('retries after an error', async () => {
    const refetch = jest.fn();
    render(
      <SlotEpisodes
        slot={1}
        character={rick}
        other={null}
        comparison={comparison({ status: 'error', refetch })}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(refetch).toHaveBeenCalledTimes(1);
  });
});
