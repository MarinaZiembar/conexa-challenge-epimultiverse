import { onlineManager } from '@tanstack/react-query';
import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { axe } from '../../../test/axe';
import { makeCharacter } from '../../../test/make-character';
import { server } from '../../../test/msw/server';
import { render } from '../../../test/render';
import { createQueryWrapper } from '../../../test/render-with-query';
import { CharacterPicker, pickerView } from './character-picker';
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

afterEach(() => onlineManager.setOnline(true));

describe('pickerView', () => {
  const base = { isPending: false, isError: false, isPaused: false, isPlaceholderData: false };

  it.each([
    [{ ...base, isPending: true }, 'loading'],
    [{ ...base, isPending: true, isPaused: true }, 'offline'],
    [{ ...base, isPlaceholderData: true, isPaused: true }, 'offline'],
    [{ ...base, isError: true }, 'error'],
    [{ ...base, isPaused: true }, 'list'],
    [base, 'list'],
  ] as const)('%o → %s', (state, expected) => {
    expect(pickerView(state)).toBe(expected);
  });
});

describe('CharacterPicker', () => {
  it('shows the first page of characters inside a labelled dialog', async () => {
    renderPicker();
    expect(screen.getByRole('dialog', { name: 'Elegí el personaje #1' })).toBeInTheDocument();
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

  it('scrolls the list back to the top when changing page', async () => {
    renderPicker();
    await screen.findByRole('radio', { name: /Character 11,/ });
    const body = screen.getByTestId('picker-body');
    body.scrollTop = 240;

    await userEvent.click(screen.getByRole('button', { name: 'Página siguiente' }));

    expect(body.scrollTop).toBe(0);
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
      within(group).getByRole('radio', { name: /Character 11, .*Personaje #1/ }),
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

  it('explains that a page is not available offline yet and loads it when the network comes back', async () => {
    act(() => onlineManager.setOnline(false));
    renderPicker();

    expect(
      await screen.findByRole('heading', {
        name: 'Esta página todavía no está disponible sin conexión',
      }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('radio')).not.toBeInTheDocument();

    act(() => onlineManager.setOnline(true));
    expect(await screen.findByRole('radio', { name: /Character 11,/ })).toBeInTheDocument();
  });

  it('keeps the focus inside the dialog and gives it back when closing', async () => {
    const opener = document.createElement('button');
    opener.textContent = 'Abrir';
    document.body.append(opener);
    opener.focus();

    const { Wrapper } = createQueryWrapper();
    const { unmount } = render(<CharacterPicker slot={1} />, { wrapper: Wrapper });
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('searchbox')).toHaveFocus();
    await screen.findByRole('radio', { name: /Character 11,/ });

    await userEvent.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Cerrar selector' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Página siguiente' })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Cerrar selector' })).toHaveFocus();

    await userEvent.click(screen.getByRole('button', { name: 'Cerrar selector' }));
    expect(useSelectionStore.getState().isPanelOpen).toBe(false);
    unmount();
    expect(opener).toHaveFocus();
    opener.remove();
  });

  it('is titled "Cambiar" when the slot already has a character', async () => {
    act(() => useSelectionStore.getState().select(1, makeCharacter(11)));
    act(() => useSelectionStore.getState().open(1));
    renderPicker();
    expect(screen.getByRole('dialog', { name: 'Cambiar personaje #1' })).toBeInTheDocument();
    expect(await screen.findByRole('radio', { name: /Character 11, .*Actual/ })).toBeChecked();
  });

  it('focuses the search field when opening', () => {
    renderPicker();
    expect(screen.getByRole('searchbox', { name: 'Buscar por nombre' })).toHaveFocus();
  });

  it('searches by name from page 1 and announces the results', async () => {
    renderPicker();
    await screen.findByRole('radio', { name: /Character 11,/ });
    await userEvent.click(screen.getByRole('button', { name: 'Página siguiente' }));
    await screen.findByRole('radio', { name: /Character 21,/ });

    await userEvent.type(screen.getByRole('searchbox'), 'ter 12');

    expect(await screen.findByText('1 personaje encontrado')).toHaveAttribute(
      'aria-live',
      'polite',
    );
    expect(screen.getAllByRole('radio').map((radio) => radio.getAttribute('aria-label'))).toEqual([
      'Character 12, Earth (C-137), Vivo, Humano',
    ]);
    expect(screen.getByText('Página 1 de 1')).toBeInTheDocument();
  });

  it('filters by status', async () => {
    renderPicker();
    await screen.findByRole('radio', { name: /Character 11,/ });

    await userEvent.click(screen.getByRole('button', { name: 'Filtrar por estado' }));
    await userEvent.click(screen.getByRole('button', { name: 'Muerto' }));

    expect(
      await screen.findByRole('radio', { name: 'Character 11, Earth (C-137), Muerto, Humano' }),
    ).toBeInTheDocument();
    expect(screen.getByText('2 personajes encontrados')).toBeInTheDocument();
  });

  it('explains when nobody matches and lets the user clear the search', async () => {
    renderPicker();
    await screen.findByRole('radio', { name: /Character 11,/ });

    await userEvent.type(screen.getByRole('searchbox'), 'nadie');

    expect(
      await screen.findByRole('heading', {
        name: 'No encontramos personajes con ese nombre en este universo',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('No se encontraron personajes')).toBeInTheDocument();
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Limpiar búsqueda' }));
    expect(screen.getByRole('searchbox')).toHaveValue('');
    expect(await screen.findByRole('radio', { name: /Character 11,/ })).toBeInTheDocument();
  });

  it('clears the search with Escape before closing the dialog', async () => {
    renderPicker();
    await userEvent.type(screen.getByRole('searchbox'), 'Rick');

    await userEvent.keyboard('{Escape}');
    expect(screen.getByRole('searchbox')).toHaveValue('');
    expect(useSelectionStore.getState().isPanelOpen).toBe(true);

    await userEvent.keyboard('{Escape}');
    expect(useSelectionStore.getState().isPanelOpen).toBe(false);
  });

  it('keeps each slot search independent', async () => {
    const { Wrapper } = createQueryWrapper();
    const { rerender } = render(<CharacterPicker key={1} slot={1} />, { wrapper: Wrapper });
    await userEvent.type(screen.getByRole('searchbox'), 'ter 12');
    await screen.findByText('1 personaje encontrado');

    rerender(<CharacterPicker key={2} slot={2} />);

    expect(screen.getByRole('searchbox')).toHaveValue('');
    expect(await screen.findByRole('radio', { name: /Character 11,/ })).toBeInTheDocument();
  });

  it('says clearly when a search is not available offline', async () => {
    renderPicker();
    await screen.findByRole('radio', { name: /Character 11,/ });
    act(() => onlineManager.setOnline(false));

    await userEvent.type(screen.getByRole('searchbox'), 'morty');

    expect(
      await screen.findByRole('heading', {
        name: 'Esta búsqueda todavía no está disponible sin conexión',
      }),
    ).toBeInTheDocument();
  });

  it('does not search with less than 3 characters or only spaces', async () => {
    const searches: string[] = [];
    server.events.on('request:start', ({ request }) => {
      const name = new URL(request.url).searchParams.get('name');
      if (name !== null) {
        searches.push(name);
      }
    });
    renderPicker();
    await screen.findByRole('radio', { name: /Character 11,/ });
    const input = screen.getByRole('searchbox');

    await userEvent.type(input, '    ');
    await userEvent.type(input, 'ch');
    expect(
      await screen.findByText('Escribí al menos 3 caracteres para buscar.'),
    ).toBeInTheDocument();
    expect(input).toHaveAccessibleDescription('Escribí al menos 3 caracteres para buscar.');
    await new Promise((resolve) => setTimeout(resolve, 400));
    expect(searches).toEqual([]);
    expect(screen.getAllByRole('radio')).toHaveLength(2);

    await userEvent.type(input, 'a');
    await screen.findByText('2 personajes encontrados');
    expect(searches).toEqual(['cha']);
    expect(
      screen.queryByText('Escribí al menos 3 caracteres para buscar.'),
    ).not.toBeInTheDocument();
    server.events.removeAllListeners();
  });
});
