import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from '../../../test/axe';
import { makeCharacter } from '../../../test/make-character';
import { render } from '../../../test/render';
import { SlotCard } from './slot-card';
import { useSelectionStore } from '@/store/selection.store';

const rick = { ...makeCharacter(1), name: 'Rick Sanchez' };

beforeEach(() => {
  localStorage.clear();
  act(() => {
    useSelectionStore.getState().clear();
    useSelectionStore.getState().select(1, rick);
    useSelectionStore.getState().close();
  });
});

describe('SlotCard', () => {
  it('shows the pinned character with its tag, status and species', async () => {
    const { container } = render(<SlotCard slot={1} character={rick} />);
    expect(screen.getByRole('heading', { name: 'Rick Sanchez' })).toBeInTheDocument();
    expect(screen.getByText('#1')).toBeInTheDocument();
    expect(screen.getByText('Vivo')).toBeInTheDocument();
    expect(screen.getByText('Humano')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows the origin universe under the name', () => {
    render(<SlotCard slot={1} character={rick} />);
    expect(screen.getByText('Earth (C-137)')).toBeInTheDocument();
  });

  it('translates an unknown origin and skips it for selections saved before it existed', () => {
    const { rerender } = render(<SlotCard slot={1} character={{ ...rick, origin: 'unknown' }} />);
    expect(screen.getByText('Origen desconocido')).toBeInTheDocument();

    rerender(<SlotCard slot={1} character={{ ...rick, origin: undefined as never }} />);
    expect(screen.queryByText('Origen desconocido')).not.toBeInTheDocument();
  });

  it('has a single button that opens the picker to change the character', async () => {
    render(<SlotCard slot={1} character={rick} />);
    expect(screen.getAllByRole('button')).toHaveLength(1);

    await userEvent.click(screen.getByRole('button', { name: 'Cambiar personaje #1' }));
    expect(useSelectionStore.getState()).toMatchObject({ activeSlot: 1, isPanelOpen: true });
    expect(useSelectionStore.getState().character1).toEqual(rick);
  });

  it('marks the edit button while editing', () => {
    render(<SlotCard slot={1} character={rick} isEditing />);
    expect(screen.getByRole('button', { name: 'Cambiar personaje #1' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('only keeps the avatar and the edit button in its compact version', () => {
    render(<SlotCard slot={1} character={rick} compact />);
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cambiar personaje #1' })).toBeInTheDocument();
  });
});
