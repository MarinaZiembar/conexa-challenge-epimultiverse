import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from '../../../test/axe';
import { makeCharacter } from '../../../test/make-character';
import { render } from '../../../test/render';
import { CharacterSlot } from './character-slot';
import { useSelectionStore } from '@/store/selection.store';

beforeEach(() => {
  localStorage.clear();
  act(() => useSelectionStore.getState().clear());
});

describe('CharacterSlot', () => {
  it('invites to choose the first character', async () => {
    render(<CharacterSlot slot={1} />);
    expect(screen.getByRole('region', { name: 'Personaje #1' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Elegir personaje' }));
    expect(useSelectionStore.getState()).toMatchObject({ activeSlot: 1, isPanelOpen: true });
  });

  it('shows that it is being chosen while its panel is open', () => {
    act(() => useSelectionStore.getState().open(1));
    render(<CharacterSlot slot={1} />);
    expect(screen.getByRole('button', { name: 'Eligiendo…' })).toBeDisabled();
  });

  it('locks the second slot until the first one is chosen', () => {
    render(<CharacterSlot slot={2} />);
    expect(screen.getByText('Se habilita cuando elijas el personaje #1')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Elegir personaje' })).toBeDisabled();
  });

  it('shows the chosen character with an edit button', async () => {
    act(() => useSelectionStore.getState().select(1, makeCharacter(4)));
    act(() => useSelectionStore.getState().close());
    render(<CharacterSlot slot={1} />);

    expect(screen.getByRole('heading', { name: 'Character 4' })).toBeInTheDocument();
    expect(screen.getByText('Vivo')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Cambiar personaje #1' }));
    expect(useSelectionStore.getState()).toMatchObject({ activeSlot: 1, isPanelOpen: true });
  });

  it('removes the chosen character', async () => {
    act(() => useSelectionStore.getState().select(1, makeCharacter(4)));
    act(() => useSelectionStore.getState().close());
    render(<CharacterSlot slot={1} />);

    await userEvent.click(screen.getByRole('button', { name: 'Quitar personaje #1' }));

    expect(useSelectionStore.getState().character1).toBeNull();
    expect(screen.getByRole('button', { name: 'Elegir personaje' })).toBeInTheDocument();
  });

  it('has no accessibility violations, empty or with a character', async () => {
    const { container, rerender } = render(<CharacterSlot slot={1} />);
    expect(await axe(container)).toHaveNoViolations();

    act(() => useSelectionStore.getState().select(1, makeCharacter(4)));
    rerender(<CharacterSlot slot={1} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
