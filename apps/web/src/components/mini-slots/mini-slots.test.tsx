import { act, screen } from '@testing-library/react';
import { axe } from '../../../test/axe';
import { makeCharacter } from '../../../test/make-character';
import { render } from '../../../test/render';
import { MiniSlots } from './mini-slots';
import { useSelectionStore } from '@/store/selection.store';

beforeEach(() => {
  localStorage.clear();
  act(() => useSelectionStore.getState().clear());
});

describe('MiniSlots', () => {
  it('shows an edit button only for chosen characters', async () => {
    act(() => useSelectionStore.getState().select(1, makeCharacter(1)));
    const { container } = render(<MiniSlots />);

    expect(screen.getByRole('button', { name: 'Cambiar personaje #1' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Cambiar personaje #2' })).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
