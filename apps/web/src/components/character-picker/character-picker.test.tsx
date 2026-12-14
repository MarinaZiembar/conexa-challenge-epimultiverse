import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { axe } from '../../../test/axe';
import { makeCharacter } from '../../../test/make-character';
import { server } from '../../../test/msw/server';
import { render } from '../../../test/render';
import { createQueryWrapper } from '../../../test/render-with-query';
import { CharacterPicker } from './character-picker';
import { useSelectionStore } from '@/store/selection.store';

const renderPicker = (slot: 1 | 2 = 1) => {
  const { Wrapper } = createQueryWrapper();
  render(<CharacterPicker slot={slot} />, { wrapper: Wrapper });
};

beforeEach(() => {
  localStorage.clear();
  act(() => useSelectionStore.getState().clear());
  act(() => useSelectionStore.getState().open(1));
});

describe('CharacterPicker', () => {
  it('shows the first page of characters inside a labelled dialog', async () => {
    renderPicker();
    expect(screen.getByRole('dialog', { name: 'Elegí el personaje #1' })).toHaveFocus();
    expect(await screen.findByRole('radio', { name: /Character 11,/ })).toBeInTheDocument();
    expect(screen.getByText('6 personajes')).toBeInTheDocument();
  });

  it('paginates the list', async () => {
    renderPicker();
    await screen.findByRole('radio', { name: /Character 11,/ });

    await userEvent.click(screen.getByRole('button', { name: 'Página siguiente' }));

    expect(await screen.findByRole('radio', { name: /Character 21,/ })).toBeInTheDocument();
    expect(screen.getByText('Página 2 de 3')).toBeInTheDocument();
  });

  it('selects a character for its slot and moves on to the second slot', async () => {
    renderPicker();
    await userEvent.click(await screen.findByRole('radio', { name: /Character 12,/ }));

    expect(useSelectionStore.getState()).toMatchObject({
      character1: expect.objectContaining({ id: 12 }),
      activeSlot: 2,
      isPanelOpen: true,
    });
  });

  it('keeps the selection while paginating', async () => {
    act(() => useSelectionStore.getState().select(1, makeCharacter(11)));
    act(() => useSelectionStore.getState().open(1));
    renderPicker();
    expect(await screen.findByRole('radio', { name: /Character 11,/ })).toBeChecked();

    await userEvent.click(screen.getByRole('button', { name: 'Página siguiente' }));
    await screen.findByRole('radio', { name: /Character 21,/ });
    await userEvent.click(screen.getByRole('button', { name: 'Página anterior' }));

    expect(await screen.findByRole('radio', { name: /Character 11,/ })).toBeChecked();
    expect(useSelectionStore.getState().character1?.id).toBe(11);
  });

  it('disables the character already chosen for the other slot', async () => {
    act(() => useSelectionStore.getState().select(1, makeCharacter(11)));
    renderPicker(2);

    const group = await screen.findByRole('radiogroup', {
      name: 'Personajes disponibles para el #2',
    });
    expect(
      within(group).getByRole('radio', { name: /Character 11, .*Ya seleccionado como #1/ }),
    ).toHaveAttribute('aria-disabled', 'true');
  });

  it('closes with the close button and with Escape', async () => {
    renderPicker();
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar selector' }));
    expect(useSelectionStore.getState().isPanelOpen).toBe(false);

    act(() => useSelectionStore.getState().open(1));
    screen.getByRole('dialog').focus();
    await userEvent.keyboard('{Escape}');
    expect(useSelectionStore.getState().isPanelOpen).toBe(false);
  });

  it('shows an error with a retry button when the request fails', async () => {
    server.use(
      http.get(
        'https://rickandmortyapi.com/api/character',
        () => new HttpResponse(null, { status: 500 }),
        {
          once: true,
        },
      ),
    );
    renderPicker();

    expect(
      await screen.findByRole('heading', { name: 'No pudimos cargar los personajes' }),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByRole('radio', { name: /Character 11,/ })).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { Wrapper } = createQueryWrapper();
    const { container } = render(<CharacterPicker slot={1} />, { wrapper: Wrapper });
    await screen.findByRole('radio', { name: /Character 11,/ });
    expect(await axe(container)).toHaveNoViolations();
  });
});
