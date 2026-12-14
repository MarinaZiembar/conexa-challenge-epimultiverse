import { onlineManager } from '@tanstack/react-query';
import { act, screen, within } from '@testing-library/react';
import { axe } from '../../../test/axe';
import { makeCharacter } from '../../../test/make-character';
import { server } from '../../../test/msw/server';
import { render } from '../../../test/render';
import { createQueryWrapper } from '../../../test/render-with-query';
import { EpisodesBoard } from './episodes-board';
import { useSelectionStore } from '@/store/selection.store';

const rick = { ...makeCharacter(1), name: 'Rick' };
const morty = { ...makeCharacter(2), name: 'Morty' };

const choose = (slot: 1 | 2, character: typeof rick) => {
  act(() => useSelectionStore.getState().select(slot, character));
};

const chooseBoth = (episodes1: number[], episodes2: number[]) => {
  choose(1, { ...rick, episodeIds: episodes1 });
  choose(2, { ...morty, episodeIds: episodes2 });
};

const episodeRequests: string[] = [];

const renderBoard = () => {
  const { Wrapper } = createQueryWrapper();
  render(<EpisodesBoard />, { wrapper: Wrapper });
};

const codesIn = async (name: string) => {
  const section = screen.getByRole('region', { name });
  const items = await within(section).findAllByRole('listitem');
  return items.map((item) => item.textContent?.slice(0, 6));
};

const expectGuideWithoutEpisodes = (message: string) => {
  expect(
    screen.getByRole('region', { name: 'Elegí dos personajes para comparar' }),
  ).toBeInTheDocument();
  expect(screen.getByText(message)).toBeInTheDocument();
  expect(screen.queryByRole('region', { name: /^Sólo/ })).not.toBeInTheDocument();
  expect(episodeRequests).toEqual([]);
};

beforeEach(() => {
  localStorage.clear();
  episodeRequests.length = 0;
  server.events.on('request:start', ({ request }) => {
    if (request.url.includes('/episode/')) {
      episodeRequests.push(request.url);
    }
  });
  act(() => useSelectionStore.getState().clear());
});

afterEach(() => server.events.removeAllListeners());

describe('EpisodesBoard', () => {
  it('shows the guide and does not request episodes with no character', () => {
    renderBoard();
    expectGuideWithoutEpisodes('Faltan elegir los personajes #1 y #2.');
  });

  it('shows the guide and does not request episodes with only #1', () => {
    choose(1, rick);
    renderBoard();
    expectGuideWithoutEpisodes('Falta elegir el personaje #2.');
  });

  it('shows the guide and does not request episodes with only #2', () => {
    chooseBoth([1], [2]);
    act(() => useSelectionStore.getState().clear(1));
    renderBoard();
    expectGuideWithoutEpisodes('Falta elegir el personaje #1.');
  });

  it('does not accept the same character in both slots', () => {
    choose(1, rick);
    choose(2, { ...rick });
    renderBoard();
    expect(useSelectionStore.getState().character2).toBeNull();
    expectGuideWithoutEpisodes('Falta elegir el personaje #2.');
  });

  it('splits the episodes into only #1, shared and only #2 with a single request', async () => {
    chooseBoth([1, 2, 3], [3, 4]);
    renderBoard();

    expect(await codesIn('Sólo Rick')).toEqual(['S01E01', 'S01E02']);
    expect(await codesIn('Rick y Morty')).toEqual(['S01E03']);
    expect(await codesIn('Sólo Morty')).toEqual(['S01E04']);
    expect(episodeRequests).toEqual(['https://rickandmortyapi.com/api/episode/1,2,3,4']);
  });

  it('keeps the order only #1, shared, only #2', () => {
    chooseBoth([1], [1]);
    renderBoard();
    expect(
      screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent),
    ).toEqual(['Sólo Rick', 'Rick y Morty', 'Sólo Morty']);
  });

  it('goes back to the guide when a selection is cleared', async () => {
    chooseBoth([1], [1]);
    renderBoard();
    expect(await codesIn('Rick y Morty')).toEqual(['S01E01']);

    act(() => useSelectionStore.getState().clear(2));

    expect(screen.getByText('Falta elegir el personaje #2.')).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: /^Sólo/ })).not.toBeInTheDocument();
  });

  it('explains when the characters never met', async () => {
    chooseBoth([1], [2]);
    renderBoard();

    expect(
      await screen.findByRole('heading', {
        name: 'Estos personajes nunca coincidieron en un episodio',
      }),
    ).toBeInTheDocument();
    expect(await codesIn('Sólo Rick')).toEqual(['S01E01']);
    expect(await codesIn('Sólo Morty')).toEqual(['S01E02']);
  });

  it('explains when a character has no episodes without the other', async () => {
    chooseBoth([1, 2], [1, 2, 3]);
    renderBoard();

    expect(
      await screen.findByRole('heading', { name: 'Rick no tiene episodios sin Morty' }),
    ).toBeInTheDocument();
    expect(await codesIn('Rick y Morty')).toEqual(['S01E01', 'S01E02']);
    expect(await codesIn('Sólo Morty')).toEqual(['S01E03']);
  });

  it('shows the guide in English', () => {
    choose(1, rick);
    render(<EpisodesBoard />, { wrapper: createQueryWrapper().Wrapper, locale: 'en' });
    expect(
      screen.getByRole('region', { name: 'Choose two characters to compare' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Character #2 is still missing.')).toBeInTheDocument();
  });

  it('shows the three sections in English', async () => {
    chooseBoth([1, 2], [2]);
    render(<EpisodesBoard />, { wrapper: createQueryWrapper().Wrapper, locale: 'en' });

    expect(await codesIn('Only Rick')).toEqual(['S01E01']);
    expect(await codesIn('Rick & Morty')).toEqual(['S01E02']);
    expect(
      await screen.findByRole('heading', { name: 'Morty has no episodes without Rick' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Rick & Morty: 1 episode')).toBeInTheDocument();
  });

  it('has no accessibility violations with the guide and with the results', async () => {
    const { Wrapper } = createQueryWrapper();
    const { container } = render(<EpisodesBoard />, { wrapper: Wrapper });
    expect(await axe(container)).toHaveNoViolations();

    chooseBoth([1, 2], [2, 3]);
    await screen.findAllByRole('listitem');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('explains that the comparison is not available offline yet', async () => {
    act(() => onlineManager.setOnline(false));
    chooseBoth([1], [1]);
    renderBoard();

    expect(
      await screen.findAllByRole('heading', {
        name: 'Esta página todavía no está disponible sin conexión',
      }),
    ).toHaveLength(3);

    act(() => onlineManager.setOnline(true));
    expect(await codesIn('Rick y Morty')).toEqual(['S01E01']);
  });
});
