import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from '../../../test/axe';
import { render } from '../../../test/render';
import { SlotEmpty } from './slot-empty';
import { useSelectionStore } from '@/store/selection.store';

beforeEach(() => {
  localStorage.clear();
  act(() => useSelectionStore.getState().clear());
});

describe('SlotEmpty', () => {
  it('invites to choose a character', async () => {
    const { container } = render(<SlotEmpty slot={1} isLocked={false} isChoosing={false} />);
    expect(screen.getByRole('heading', { name: 'Personaje #1' })).toBeInTheDocument();
    expect(screen.getByText('Elegí a quién querés comparar')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();

    await userEvent.click(screen.getByRole('button', { name: 'Elegir personaje' }));
    expect(useSelectionStore.getState()).toMatchObject({ activeSlot: 1, isPanelOpen: true });
  });

  it('explains why it is locked', () => {
    render(<SlotEmpty slot={2} isLocked isChoosing={false} />);
    expect(screen.getByText('Se habilita cuando elijas el personaje #1')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bloqueado' })).toBeDisabled();
  });

  it('points to the panel while choosing', () => {
    render(<SlotEmpty slot={1} isLocked={false} isChoosing />, { locale: 'en' });
    expect(screen.getByText('Choose in the panel')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
