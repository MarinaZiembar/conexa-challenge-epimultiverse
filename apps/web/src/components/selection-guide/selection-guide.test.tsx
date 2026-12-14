import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from '../../../test/axe';
import { makeCharacter } from '../../../test/make-character';
import { render } from '../../../test/render';
import { pendingSlots, SelectionGuide } from './selection-guide';
import { useSelectionStore } from '@/store/selection.store';

const choose = (slot: 1 | 2, id: number) => {
  act(() =>
    useSelectionStore
      .getState()
      .select(slot, { ...makeCharacter(id), name: slot === 1 ? 'Rick' : 'Morty' }),
  );
  act(() => useSelectionStore.getState().close());
};

const steps = () => screen.getAllByRole('listitem').map((item) => item.textContent);

beforeEach(() => {
  localStorage.clear();
  act(() => useSelectionStore.getState().clear());
});

describe('pendingSlots', () => {
  it('lists the slots without a character', () => {
    expect(
      pendingSlots([
        { slot: 1, character: null, locked: false },
        { slot: 2, character: null, locked: true },
      ]),
    ).toEqual([1, 2]);
    expect(
      pendingSlots([
        { slot: 1, character: makeCharacter(1), locked: false },
        { slot: 2, character: null, locked: false },
      ]),
    ).toEqual([2]);
  });
});

describe('SelectionGuide', () => {
  it('guides from the first character when none is chosen', async () => {
    render(<SelectionGuide />);
    expect(
      screen.getByRole('region', { name: 'Elegí dos personajes para comparar' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Faltan elegir los personajes #1 y #2.')).toHaveAttribute(
      'aria-live',
      'polite',
    );
    expect(steps()).toEqual([
      '○Elegí el personaje #1 (pendiente)Elegir el personaje #1',
      '○Elegí el personaje #2 (pendiente)Elegir el personaje #2',
    ]);
    expect(screen.getByRole('button', { name: 'Elegir el personaje #2' })).toBeDisabled();

    await userEvent.click(screen.getByRole('button', { name: 'Elegir el personaje #1' }));
    expect(useSelectionStore.getState()).toMatchObject({ activeSlot: 1, isPanelOpen: true });
  });

  it('marks the first character as done and asks for the second one', async () => {
    choose(1, 1);
    render(<SelectionGuide />);
    expect(screen.getByText('Falta elegir el personaje #2.')).toBeInTheDocument();
    expect(steps()).toEqual([
      '✓Personaje #1: Rick (listo)',
      '○Elegí el personaje #2 (pendiente)Elegir el personaje #2',
    ]);

    await userEvent.click(screen.getByRole('button', { name: 'Elegir el personaje #2' }));
    expect(useSelectionStore.getState()).toMatchObject({ activeSlot: 2, isPanelOpen: true });
  });

  it('asks for the first character when only the second one is chosen', () => {
    choose(1, 1);
    choose(2, 2);
    act(() => useSelectionStore.getState().clear(1));
    render(<SelectionGuide />);
    expect(screen.getByText('Falta elegir el personaje #1.')).toBeInTheDocument();
    expect(steps()).toEqual([
      '○Elegí el personaje #1 (pendiente)Elegir el personaje #1',
      '✓Personaje #2: Morty (listo)',
    ]);
    expect(screen.getByRole('button', { name: 'Elegir el personaje #1' })).toBeEnabled();
  });

  it('has no accessibility violations', async () => {
    choose(1, 1);
    const { container } = render(<SelectionGuide />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
