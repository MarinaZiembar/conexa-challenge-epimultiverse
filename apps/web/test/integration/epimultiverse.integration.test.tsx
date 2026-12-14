import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { delay, http, HttpResponse } from 'msw';
import { axe } from '../axe';
import { mockViewport } from '../match-media';
import { apiCharacterPage } from '../msw/api-data';
import {
  apiHandlers,
  CHARACTERS_URL,
  EPISODES_URL,
  neverResponds,
  serverError,
} from '../msw/api-handlers';
import { server } from '../msw/server';
import { resetStores } from '../reset-stores';
import { AppHarness } from './app-harness';
import type { Locale } from '@/i18n/routing';
import { useSelectionStore } from '@/store/selection.store';

jest.mock('@/i18n/navigation', () => ({
  usePathname: () => '/compare',
  useRouter: () => ({
    replace: (_: string, { locale }: { locale: Locale }) =>
      jest
        .requireActual<{ localeChanges: { set: (next: Locale) => void } }>('./app-harness')
        .localeChanges.set(locale),
  }),
}));

const requests: string[] = [];
const episodeRequests = () => requests.filter((url) => url.includes('/episode/'));
const consoleErrors: unknown[][] = [];

beforeEach(() => {
  localStorage.clear();
  resetStores();
  mockViewport('desktop', { reducedMotion: true });
  server.use(...apiHandlers);
  requests.length = 0;
  consoleErrors.length = 0;
  server.events.on('request:start', ({ request }) => {
    requests.push(request.url);
  });
  jest.spyOn(console, 'error').mockImplementation((...args) => {
    consoleErrors.push(args);
  });
});

afterEach(() => {
  server.events.removeAllListeners();
  jest.mocked(console.error).mockRestore();
  expect(consoleErrors).toEqual([]);
});

async function renderApp() {
  const view = render(<AppHarness />);
  await act(async () => undefined);
  return view;
}

const column = (name: string) => screen.getByRole('region', { name });
const dialog = (name: string) => screen.getByRole('dialog', { name });
const radio = (name: string) => screen.findByRole('radio', { name: new RegExp(`^${name},`) });

async function openPicker(slot: 1 | 2) {
  await userEvent.click(
    within(column(`Personaje #${slot}`)).getByRole('button', { name: 'Elegir personaje' }),
  );
}

async function goToPage2(slot: 1 | 2) {
  const picker = dialog(`Elegí el personaje #${slot}`);
  await userEvent.click(within(picker).getByRole('button', { name: 'Página siguiente' }));
  await within(picker).findByText('Página 2 de 2');
}

async function chooseJerryAndMeeseeks() {
  await openPicker(1);
  await goToPage2(1);
  await userEvent.click(await radio('Jerry Smith'));
  await goToPage2(2);
  await userEvent.click(await radio('Mr. Meeseeks'));
  await screen.findByRole('heading', { name: 'Episodios en común · 2' });
}

const episodeCodes = (list: HTMLElement) =>
  within(list)
    .getAllByRole('listitem')
    .map((item) => item.textContent?.match(/S\d{2}E\d{2}/)?.[0]);

describe('Epimultiverse · integración', () => {
  it('1. carga la primera página con skeletons antes de los datos', async () => {
    await renderApp();
    expect(column('Personaje #1')).toBeInTheDocument();
    expect(column('Personaje #2')).toBeInTheDocument();

    server.use(
      http.get(
        CHARACTERS_URL,
        async () => {
          await delay(100);
          return HttpResponse.json(apiCharacterPage(1));
        },
        { once: true },
      ),
    );
    await openPicker(1);
    expect((await screen.findAllByTestId('character-skeleton')).length).toBeGreaterThan(0);
    expect(await radio('Rick Sanchez')).toBeInTheDocument();
    expect(screen.queryByTestId('character-skeleton')).not.toBeInTheDocument();
    expect(screen.getAllByRole('radio').map((card) => card.getAttribute('aria-label'))).toEqual([
      expect.stringMatching(/^Rick Sanchez/),
      expect.stringMatching(/^Morty Smith/),
      expect.stringMatching(/^Summer Smith/),
      expect.stringMatching(/^Beth Smith/),
    ]);
    expect(within(dialog('Elegí el personaje #1')).getByText('Página 1 de 2')).toBeInTheDocument();
  });

  it('2. pagina de forma independiente en #1 y #2', async () => {
    await renderApp();
    await openPicker(1);
    await goToPage2(1);
    await userEvent.click(await radio('Jerry Smith'));

    const second = dialog('Elegí el personaje #2');
    expect(within(second).getByText('Página 1 de 2')).toBeInTheDocument();
    expect(await radio('Rick Sanchez')).toBeInTheDocument();
    expect(
      requests.filter((url) => url.includes('/character?') && url.includes('page=1')),
    ).not.toEqual([]);
  });

  it('3. con 0 o 1 personaje no compara ni pide episodios en común', async () => {
    await renderApp();
    expect(screen.getByText('Aparecen cuando elijas a los dos personajes.')).toBeInTheDocument();
    expect(episodeRequests()).toEqual([]);

    await openPicker(1);
    await goToPage2(1);
    await userEvent.click(await radio('Abradolf Lincler'));
    await userEvent.keyboard('{Escape}');
    await within(column('Personaje #1')).findByRole('heading', { name: 'Episodios · 2' });

    expect(screen.getByText('Aparecen cuando elijas a los dos personajes.')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /Episodios en común ·/ })).not.toBeInTheDocument();
    expect(episodeRequests()).toEqual(['https://rickandmortyapi.com/api/episode/10,11']);
  });

  it('4. con dos personajes muestra Sólo #1, En común y Sólo #2', async () => {
    const { container } = await renderApp();
    await chooseJerryAndMeeseeks();

    const shared = screen.getByRole('region', { name: 'Episodios: Episodios en común · 2' });
    expect(episodeCodes(shared)).toEqual(['S01E10', 'S02E02']);
    const onlyFirst = await screen.findByRole('region', { name: 'Episodios: Sólo #1 · 6' });
    expect(episodeCodes(onlyFirst)).toEqual([
      'S01E06',
      'S01E07',
      'S01E08',
      'S01E09',
      'S01E11',
      'S02E01',
    ]);
    const onlySecond = await screen.findByRole('region', { name: 'Episodios: Sólo #2 · 1' });
    expect(within(onlySecond).getByText('Meeseeks and Destroy')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('5. cambiar la selección actualiza los resultados y lo anuncia', async () => {
    await renderApp();
    await chooseJerryAndMeeseeks();

    await userEvent.click(screen.getByRole('button', { name: 'Cambiar personaje #2' }));
    const picker = dialog('Cambiar personaje #2');
    await userEvent.click(within(picker).getByRole('button', { name: 'Página siguiente' }));
    await userEvent.click(await radio('Birdperson'));

    expect(
      await screen.findByRole('heading', { name: 'Episodios en común · 1' }),
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByRole('region', { name: 'Episodios en común · 1' })).toHaveFocus(),
    );
    expect(screen.getByText('Jerry Smith ∩ Birdperson')).toBeInTheDocument();
    expect(
      await screen.findByRole('region', { name: 'Episodios: Sólo #1 · 7' }),
    ).toBeInTheDocument();
    expect(episodeRequests().at(-1)).toBe(
      'https://rickandmortyapi.com/api/episode/6,7,8,9,10,11,12,13',
    );
  });

  it('6. el personaje elegido en un lado queda deshabilitado en el otro', async () => {
    await renderApp();
    await openPicker(1);
    await goToPage2(1);
    await userEvent.click(await radio('Jerry Smith'));
    await goToPage2(2);

    const jerry = await radio('Jerry Smith');
    expect(jerry).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(jerry);
    expect(useSelectionStore.getState().character2).toBeNull();
  });

  it('7. ante un error 500 en los episodios muestra el error y "Reintentar" recupera', async () => {
    await renderApp();
    server.use(serverError(EPISODES_URL));
    await openPicker(1);
    await goToPage2(1);
    await userEvent.click(await radio('Abradolf Lincler'));

    const first = column('Personaje #1');
    expect(await within(first).findByRole('alert')).toBeInTheDocument();
    await userEvent.click(within(first).getByRole('button', { name: 'Reintentar' }));
    expect(await within(first).findByText('Ricksy Business')).toBeInTheDocument();
  });

  it('7. ante un timeout en los episodios muestra el error y "Reintentar" recupera', async () => {
    await renderApp();
    await openPicker(1);
    await goToPage2(1);
    const timeout = new AbortController();
    const signal = jest.spyOn(AbortSignal, 'timeout').mockReturnValue(timeout.signal);
    server.use(neverResponds(EPISODES_URL));
    await userEvent.click(await radio('Abradolf Lincler'));
    await act(async () => timeout.abort(new DOMException('timeout', 'TimeoutError')));

    const first = column('Personaje #1');
    expect(await within(first).findByRole('alert')).toBeInTheDocument();
    signal.mockRestore();
    server.use(...apiHandlers);
    await userEvent.click(within(first).getByRole('button', { name: 'Reintentar' }));
    expect(await within(first).findByText('Ricksy Business')).toBeInTheDocument();
  });

  it('7. ante un error al cargar personajes, "Reintentar" recupera la lista', async () => {
    server.use(serverError(CHARACTERS_URL));
    await renderApp();
    await openPicker(1);
    const picker = dialog('Elegí el personaje #1');
    expect(await within(picker).findByRole('alert')).toBeInTheDocument();
    await userEvent.click(within(picker).getByRole('button', { name: 'Reintentar' }));
    expect(await radio('Rick Sanchez')).toBeInTheDocument();
  });

  it('8. cambiar de idioma mantiene la selección y traduce la interfaz', async () => {
    await renderApp();
    await chooseJerryAndMeeseeks();

    await userEvent.click(screen.getByRole('button', { name: 'EN English' }));

    expect(await screen.findByRole('heading', { name: 'Shared episodes · 2' })).toBeInTheDocument();
    expect(column('Character #1')).toHaveTextContent('Jerry Smith');
    expect(column('Character #2')).toHaveTextContent('Mr. Meeseeks');
    expect(screen.getByRole('button', { name: 'EN English' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('9. al volver a montar la app restaura #1 y #2 desde el almacenamiento', async () => {
    const { unmount } = await renderApp();
    await chooseJerryAndMeeseeks();
    unmount();
    const saved = { ...localStorage };
    useSelectionStore.setState({ character1: null, character2: null });
    Object.entries(saved).forEach(([key, value]) => localStorage.setItem(key, value));

    await renderApp();
    expect(
      await screen.findByRole('heading', { name: 'Episodios en común · 2' }),
    ).toBeInTheDocument();
    expect(column('Personaje #1')).toHaveTextContent('Jerry Smith');
    expect(column('Personaje #2')).toHaveTextContent('Mr. Meeseeks');
  });

  it('acepta la respuesta de un solo episodio como objeto en lugar de array', async () => {
    server.use(
      http.get(EPISODES_URL, ({ params }) => {
        expect(params.ids).toBe('11');
        return HttpResponse.json({
          id: 11,
          name: 'Ricksy Business',
          air_date: 'April 14, 2014',
          episode: 'S01E11',
          characters: [],
          url: 'https://rickandmortyapi.com/api/episode/11',
          created: '2017-11-10T12:56:34.747Z',
        });
      }),
    );
    await renderApp();
    await openPicker(1);
    await goToPage2(1);
    await userEvent.click(await radio('Birdperson'));
    expect(await within(column('Personaje #1')).findByText('Ricksy Business')).toBeInTheDocument();
  });
});
