import { act, screen } from '@testing-library/react';
import { axe } from '../../../test/axe';
import { makeCharacter } from '../../../test/make-character';
import { render } from '../../../test/render';
import { getSteps, Stepper } from './stepper';
import { useSelectionStore } from '@/store/selection.store';

beforeEach(() => {
  localStorage.clear();
  act(() => useSelectionStore.getState().clear());
});

describe('getSteps', () => {
  it.each([
    [
      { hasCharacter1: false, hasCharacter2: false, editingSlot: null },
      { 1: 'current', 2: 'pending', 3: 'pending' },
    ],
    [
      { hasCharacter1: true, hasCharacter2: false, editingSlot: null },
      { 1: 'done', 2: 'current', 3: 'pending' },
    ],
    [
      { hasCharacter1: true, hasCharacter2: true, editingSlot: null },
      { 1: 'done', 2: 'done', 3: 'current' },
    ],
    [
      { hasCharacter1: true, hasCharacter2: true, editingSlot: 1 },
      { 1: 'current', 2: 'done', 3: 'pending' },
    ],
    [
      { hasCharacter1: false, hasCharacter2: true, editingSlot: null },
      { 1: 'current', 2: 'done', 3: 'pending' },
    ],
  ] as const)('%o → %o', (input, expected) => {
    expect(getSteps(input)).toEqual(expected);
  });
});

describe('Stepper', () => {
  it('marks the current step and announces it', () => {
    act(() => useSelectionStore.getState().select(1, makeCharacter(1)));
    act(() => useSelectionStore.getState().close());
    render(<Stepper />);

    const steps = screen.getAllByRole('listitem');
    expect(screen.getByRole('list', { name: 'Pasos' })).toBeInTheDocument();
    expect(steps[0]).toHaveTextContent('Personaje #1 (listo)');
    expect(steps[1]).toHaveAttribute('aria-current', 'step');
    expect(steps[2]).not.toHaveAttribute('aria-current');
    expect(screen.getByText('Paso 2 de 3: Personaje #2')).toHaveAttribute('aria-live', 'polite');
  });

  it('updates with the store without re-rendering forever (regression)', () => {
    const errors = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    render(<Stepper />);
    act(() => useSelectionStore.getState().select(1, makeCharacter(1)));
    act(() => useSelectionStore.getState().select(2, makeCharacter(2)));
    expect(screen.getByText('Paso 3 de 3: Episodios en común')).toBeInTheDocument();
    expect(errors).not.toHaveBeenCalled();
    errors.mockRestore();
  });

  it('is translated and has no accessibility violations', async () => {
    const { container } = render(<Stepper />, { locale: 'en' });
    expect(screen.getByText('Step 1 of 3: Character #1')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
