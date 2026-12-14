import { act, render, screen, within } from '@testing-library/react';
import { makeCharacter } from '../../../test/make-character';
import { createQueryWrapper } from '../../../test/render-with-query';
import { EpisodesBoard } from './episodes-board';
import { useSelectionStore } from '@/store/selection.store';

const choose = (episodes1: number[], episodes2: number[]) => {
  act(() =>
    useSelectionStore.getState().select(1, { ...makeCharacter(1, episodes1), name: 'Rick' }),
  );
  act(() =>
    useSelectionStore.getState().select(2, { ...makeCharacter(2, episodes2), name: 'Morty' }),
  );
};

const renderBoard = () => {
  const { Wrapper } = createQueryWrapper();
  render(<EpisodesBoard />, { wrapper: Wrapper });
};

const codesIn = async (name: string) => {
  const section = screen.getByRole('region', { name });
  const items = await within(section).findAllByRole('listitem');
  return items.map((item) => item.textContent?.slice(0, 6));
};

beforeEach(() => {
  localStorage.clear();
  act(() => useSelectionStore.getState().clear());
});

describe('EpisodesBoard', () => {
  it('shows the three sections waiting for both characters', () => {
    renderBoard();
    expect(screen.getAllByText('Elegí los dos personajes para ver sus episodios.')).toHaveLength(3);
    expect(screen.getByRole('region', { name: 'Personaje #1 y Personaje #2' })).toBeInTheDocument();
  });

  it('splits the episodes into only #1, shared and only #2', async () => {
    choose([1, 2, 3], [3, 4]);
    renderBoard();

    expect(await codesIn('Sólo Rick')).toEqual(['S01E01', 'S01E02']);
    expect(await codesIn('Rick y Morty')).toEqual(['S01E03']);
    expect(await codesIn('Sólo Morty')).toEqual(['S01E04']);
  });

  it('keeps the order only #1, shared, only #2', () => {
    renderBoard();
    expect(
      screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent),
    ).toEqual(['Sólo Personaje #1', 'Personaje #1 y Personaje #2', 'Sólo Personaje #2']);
  });

  it('explains when the characters never met', async () => {
    choose([1], [2]);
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
    choose([1, 2], [1, 2, 3]);
    renderBoard();

    expect(
      await screen.findByRole('heading', { name: 'Rick no tiene episodios sin Morty' }),
    ).toBeInTheDocument();
    expect(await codesIn('Rick y Morty')).toEqual(['S01E01', 'S01E02']);
    expect(await codesIn('Sólo Morty')).toEqual(['S01E03']);
  });
});
