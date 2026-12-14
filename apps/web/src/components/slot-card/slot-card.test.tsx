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

  it('edits and removes the character', async () => {
    render(<SlotCard slot={1} character={rick} />);

    await userEvent.click(screen.getByRole('button', { name: 'Cambiar personaje #1' }));
    expect(useSelectionStore.getState()).toMatchObject({ activeSlot: 1, isPanelOpen: true });

    await userEvent.click(screen.getByRole('button', { name: 'Quitar personaje #1' }));
    expect(useSelectionStore.getState().character1).toBeNull();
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
    expect(screen.queryByRole('button', { name: 'Quitar personaje #1' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cambiar personaje #1' })).toBeInTheDocument();
  });
});
