import { act, renderHook } from '@testing-library/react';
import {
  migrateSelection,
  useActiveSlot,
  useBothSelected,
  useCharacter1,
  useCharacter2,
  useIsPanelOpen,
  useSelectionStore,
} from './selection.store';
import type { Character } from '@/features/characters';

const makeCharacter = (id: number): Character => ({
  id,
  name: `Character ${id}`,
  status: 'alive',
  species: 'Human',
  image: `https://rickandmortyapi.com/api/character/avatar/${id}.jpeg`,
  origin: 'Earth (C-137)',
  episodeIds: [1],
});

const rick = makeCharacter(1);
const morty = makeCharacter(2);
const summer = makeCharacter(3);

const state = () => useSelectionStore.getState();

beforeEach(() => {
  localStorage.clear();
  act(() => state().clear());
});

describe('selection store', () => {
  it('starts empty and closed', () => {
    expect(state()).toMatchObject({
      character1: null,
      character2: null,
      activeSlot: null,
      isPanelOpen: false,
    });
  });

  it('opens and closes the selector panel for a slot', () => {
    act(() => state().open(1));
    expect(state()).toMatchObject({ activeSlot: 1, isPanelOpen: true });

    act(() => state().close());
    expect(state()).toMatchObject({ activeSlot: null, isPanelOpen: false });
  });

  it('selects the first character and moves the panel to the second slot', () => {
    act(() => state().select(1, rick));
    expect(state()).toMatchObject({ character1: rick, activeSlot: 2, isPanelOpen: true });
  });

  it('closes the panel once both characters are selected', () => {
    act(() => state().select(1, rick));
    act(() => state().select(2, morty));
    expect(state()).toMatchObject({
      character1: rick,
      character2: morty,
      activeSlot: null,
      isPanelOpen: false,
    });
  });

  it('replaces a character when editing a slot', () => {
    act(() => state().select(1, rick));
    act(() => state().select(2, morty));
    act(() => state().select(1, summer));
    expect(state()).toMatchObject({ character1: summer, character2: morty });
  });

  it('ignores selecting the same character in both slots', () => {
    act(() => state().select(1, rick));
    act(() => state().select(2, rick));
    expect(state().character2).toBeNull();
  });

  it('clears one slot or everything', () => {
    act(() => state().select(1, rick));
    act(() => state().select(2, morty));

    act(() => state().clear(2));
    expect(state()).toMatchObject({ character1: rick, character2: null });

    act(() => state().clear());
    expect(state()).toMatchObject({ character1: null, character2: null, isPanelOpen: false });
  });

  it('swaps both characters', () => {
    act(() => state().select(1, rick));
    act(() => state().select(2, morty));
    act(() => state().swap());
    expect(state()).toMatchObject({ character1: morty, character2: rick });
  });

  it('persists only the selected characters', () => {
    act(() => state().select(1, rick));
    const saved = JSON.parse(localStorage.getItem('epimultiverse-selection') ?? '{}');
    expect(saved).toEqual({ state: { character1: rick, character2: null }, version: 1 });
  });

  it('restores the selection after a reload', async () => {
    localStorage.setItem(
      'epimultiverse-selection',
      JSON.stringify({ state: { character1: rick, character2: morty }, version: 1 }),
    );
    await act(() => useSelectionStore.persist.rehydrate());
    expect(state()).toMatchObject({ character1: rick, character2: morty });
  });
});

describe('migrateSelection', () => {
  it('keeps data from the current version', () => {
    expect(migrateSelection({ character1: rick }, 1)).toEqual({
      character1: rick,
      character2: null,
    });
  });

  it('drops data from other versions or with an invalid shape', () => {
    expect(migrateSelection({ character1: rick }, 0)).toEqual({
      character1: null,
      character2: null,
    });
    expect(migrateSelection(null, 1)).toEqual({ character1: null, character2: null });
  });
});

describe('selectors', () => {
  it('expose the selected characters', () => {
    const { result: first } = renderHook(() => useCharacter1());
    const { result: second } = renderHook(() => useCharacter2());
    const { result: both } = renderHook(() => useBothSelected());
    expect(first.current).toBeNull();
    expect(both.current).toBe(false);

    act(() => state().select(1, rick));
    act(() => state().select(2, morty));

    expect(first.current).toEqual(rick);
    expect(second.current).toEqual(morty);
    expect(both.current).toBe(true);
  });

  it('expose the panel state', () => {
    const { result: slot } = renderHook(() => useActiveSlot());
    const { result: open } = renderHook(() => useIsPanelOpen());

    act(() => state().open(2));

    expect(slot.current).toBe(2);
    expect(open.current).toBe(true);
  });
});
