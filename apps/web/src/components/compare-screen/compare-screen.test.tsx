import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from '../../../test/axe';
import { mockMatchMedia, mockViewport } from '../../../test/match-media';
import { renderWithProviders } from '../../../test/render-with-providers';
import { CompareScreen } from './compare-screen';
import { useSelectionStore } from '@/store/selection.store';

const renderScreen = (locale: 'es' | 'en' = 'es') =>
  renderWithProviders(<CompareScreen />, { locale });

const column = (name: string) => screen.getByRole('region', { name });

const chooseBoth = async () => {
  await userEvent.click(
    within(column('Personaje #1')).getByRole('button', { name: 'Elegir personaje' }),
  );
  await userEvent.click(await screen.findByRole('radio', { name: /Character 11,/ }));
  await userEvent.click(await screen.findByRole('radio', { name: /Character 12,/ }));
};

beforeEach(() => {
  localStorage.clear();
  act(() => useSelectionStore.getState().clear());
});

describe('CompareScreen · desktop', () => {
  beforeEach(() => mockViewport('desktop'));

  it('starts with #1 to choose, the shared column waiting and #2 locked', () => {
    renderScreen();

    expect(
      within(column('Personaje #1')).getByRole('button', { name: 'Elegir personaje' }),
    ).toBeEnabled();
    expect(screen.getByRole('heading', { name: 'Episodios en común' })).toBeInTheDocument();
    expect(
      within(column('Personaje #2')).getByRole('button', { name: 'Bloqueado' }),
    ).toBeDisabled();
    expect(screen.getByText('Paso 1 de 3: Personaje #1')).toBeInTheDocument();
  });

  it('opens the picker over the shared and #2 columns and goes on to #2', async () => {
    renderScreen();

    await userEvent.click(
      within(column('Personaje #1')).getByRole('button', { name: 'Elegir personaje' }),
    );
    expect(screen.getByRole('dialog', { name: 'Elegí el personaje #1' })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Personaje #2' })).not.toBeInTheDocument();
    expect(within(column('Personaje #1')).getByText('Elegí en el panel')).toBeInTheDocument();

    await userEvent.click(await screen.findByRole('radio', { name: /Character 11,/ }));

    expect(
      within(column('Personaje #1')).getByRole('heading', { name: 'Character 11' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Elegí el personaje #2' })).toBeInTheDocument();
    expect(
      await within(column('Personaje #1')).findByRole('heading', { name: 'Episodios · 1' }),
    ).toBeInTheDocument();
  });

  it('shows only #1, shared and only #2 with a summary once both are chosen', async () => {
    renderScreen();
    await chooseBoth();

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { name: 'Episodios en común · 1' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Character 11 ∩ Character 12')).toBeInTheDocument();
    expect(
      within(column('Personaje #1')).getByRole('heading', { name: 'Sólo #1 · 0' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Character 11 ⟷ Character 12: 0 sólo Character 11 · 1 juntos · 0 sólo Character 12',
      ),
    ).toBeInTheDocument();
  });

  it('edits a chosen character keeping the results until confirming', async () => {
    renderScreen();
    await chooseBoth();

    await userEvent.click(screen.getByRole('button', { name: 'Cambiar personaje #1' }));

    expect(screen.getByRole('dialog', { name: 'Cambiar personaje #1' })).toBeInTheDocument();
    expect(await screen.findByRole('radio', { name: /Character 11, .*Actual/ })).toBeChecked();
    expect(screen.getByRole('radio', { name: /Character 12, .*Personaje #2/ })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    expect(
      within(column('Personaje #1')).getByText(
        'Elegí con quién reemplazarlo. Los resultados se recalculan al confirmar.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText('Paso 1 de 3: Personaje #1')).toBeInTheDocument();
  });

  it('works in English', async () => {
    renderScreen('en');
    await userEvent.click(
      within(column('Character #1')).getByRole('button', { name: 'Choose character' }),
    );
    await userEvent.click(
      await screen.findByRole('radio', { name: /Character 11, Earth \(C-137\), Alive, Human/ }),
    );
    expect(screen.getByRole('dialog', { name: 'Choose character #2' })).toBeInTheDocument();
    expect(screen.getByText('Page 1 of 3')).toBeInTheDocument();
  });

  it('has no accessibility violations with both characters chosen', async () => {
    const { container } = renderScreen();
    await chooseBoth();
    await screen.findByRole('heading', { name: 'Episodios en común · 1' });

    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('CompareScreen · mobile', () => {
  beforeEach(() => {
    mockMatchMedia(false);
  });

  it('shows the mini cards, the tabs and opens the picker as a sheet', async () => {
    renderScreen();

    expect(screen.getByRole('tablist', { name: 'Episodios' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Personaje #1' })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await userEvent.click(screen.getByRole('button', { name: 'Elegir personaje' }));
    expect(screen.getByRole('dialog', { name: 'Elegí el personaje #1' })).toHaveAttribute(
      'data-sheet',
      'true',
    );
  });

  it('switches tabs with the arrow keys', async () => {
    renderScreen();
    screen.getByRole('tab', { name: 'Personaje #1' }).focus();

    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'En común' })).toHaveFocus();
    expect(screen.getByRole('tabpanel', { name: 'En común' })).toBeInTheDocument();

    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Personaje #2' })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Personaje #1' })).toHaveFocus();

    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'Personaje #2' })).toHaveFocus();

    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('tab', { name: 'Personaje #2' })).toHaveFocus();
  });

  it('opens on the shared tab when both characters are chosen', async () => {
    const { container } = renderWithProviders(<CompareScreen />, {
      selection: {
        character1: {
          id: 11,
          name: 'Rick',
          status: 'alive',
          species: 'Human',
          image: 'https://rickandmortyapi.com/api/character/avatar/11.jpeg',
          origin: 'Earth (C-137)',
          episodeIds: [1],
        },
        character2: {
          id: 12,
          name: 'Morty',
          status: 'alive',
          species: 'Human',
          image: 'https://rickandmortyapi.com/api/character/avatar/12.jpeg',
          origin: 'Earth (C-137)',
          episodeIds: [1, 2],
        },
      },
    });

    expect(screen.getByRole('tab', { name: 'En común' })).toHaveAttribute('aria-selected', 'true');
    expect(
      await screen.findByRole('heading', { name: 'Episodios en común · 1' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cambiar personaje #1' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('tab', { name: 'Personaje #2' }));
    expect(await screen.findByRole('heading', { name: 'Sólo #2 · 1' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
