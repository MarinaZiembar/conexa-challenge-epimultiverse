import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createQueryWrapper } from '../../../test/render-with-query';
import { CompareScreen } from './compare-screen';
import { useSelectionStore } from '@/store/selection.store';

beforeEach(() => {
  localStorage.clear();
  act(() => useSelectionStore.getState().clear());
});

describe('CompareScreen', () => {
  it('lets the user choose both characters in the same panel', async () => {
    const { Wrapper } = createQueryWrapper();
    render(<CompareScreen />, { wrapper: Wrapper });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await userEvent.click(
      within(screen.getByRole('region', { name: 'Personaje #1' })).getByRole('button', {
        name: 'Elegir personaje',
      }),
    );
    expect(screen.getByRole('dialog', { name: 'Elegí el personaje #1' })).toBeInTheDocument();
    await userEvent.click(await screen.findByRole('radio', { name: /Character 11,/ }));

    expect(screen.getByRole('heading', { name: 'Character 11' })).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Elegí el personaje #2' })).toBeInTheDocument();
    await userEvent.click(await screen.findByRole('radio', { name: /Character 12,/ }));

    expect(screen.getByRole('heading', { name: 'Character 12' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(
      await within(
        screen.getByRole('region', { name: 'Character 11 y Character 12' }),
      ).findAllByRole('listitem'),
    ).toHaveLength(1);
  });

  it('reopens the panel to edit a chosen character', async () => {
    const { Wrapper } = createQueryWrapper();
    render(<CompareScreen />, { wrapper: Wrapper });

    await userEvent.click(
      within(screen.getByRole('region', { name: 'Personaje #1' })).getByRole('button', {
        name: 'Elegir personaje',
      }),
    );
    await userEvent.click(await screen.findByRole('radio', { name: /Character 11,/ }));
    await userEvent.click(await screen.findByRole('radio', { name: /Character 12,/ }));

    await userEvent.click(screen.getByRole('button', { name: 'Cambiar personaje #1' }));
    expect(await screen.findByRole('radio', { name: /Character 11,/ })).toBeChecked();
  });
});
