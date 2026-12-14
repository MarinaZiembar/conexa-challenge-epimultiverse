import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from '../../../test/axe';
import { makeCharacter } from '../../../test/make-character';
import { render } from '../../../test/render';
import { SharedColumn, sharedView } from './shared-column';
import type { EpisodeComparisonResult } from '@/features/episodes';
import { useSelectionStore } from '@/store/selection.store';

const episode = (id: number) => ({ id, code: `S01E0${id}`, name: `Episode ${id}`, airDate: '' });

const comparison = (overrides: Partial<EpisodeComparisonResult> = {}): EpisodeComparisonResult => ({
  allA: [],
  allB: [],
  onlyA: [],
  shared: [episode(1), episode(2)],
  onlyB: [],
  bothSelected: true,
  status: 'success',
  refetch: jest.fn(),
  ...overrides,
});

beforeEach(() => {
  localStorage.clear();
  act(() => {
    useSelectionStore.getState().clear();
    useSelectionStore.getState().select(1, { ...makeCharacter(1), name: 'Beth' });
    useSelectionStore.getState().select(2, { ...makeCharacter(2), name: 'Abadango' });
  });
});

describe('sharedView', () => {
  it.each([
    [{ bothSelected: false }, 'waiting'],
    [{ status: 'loading' }, 'loading'],
    [{ status: 'offline' }, 'offline'],
    [{ status: 'error' }, 'error'],
    [{ shared: [] }, 'empty'],
    [{}, 'list'],
  ] as const)('%o → %s', (overrides, expected) => {
    expect(sharedView(comparison(overrides as Partial<EpisodeComparisonResult>))).toBe(expected);
  });
});

describe('SharedColumn', () => {
  it('waits for both characters', () => {
    render(<SharedColumn comparison={comparison({ bothSelected: false })} />);
    expect(screen.getByRole('heading', { name: 'Episodios en común' })).toBeInTheDocument();
    expect(screen.getByText('Aparecen cuando elijas a los dos personajes.')).toBeInTheDocument();
  });

  it('lists the shared episodes', async () => {
    const { container } = render(<SharedColumn comparison={comparison()} />);
    expect(screen.getByRole('heading', { name: 'Episodios en común · 2' })).toBeInTheDocument();
    expect(screen.getByText('Beth ∩ Abadango')).toBeInTheDocument();
    expect(
      screen.getByRole('region', { name: 'Episodios: Episodios en común · 2' }),
    ).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('explains when they never met and offers to change either character', async () => {
    const { container } = render(<SharedColumn comparison={comparison({ shared: [] })} />);

    expect(screen.getByRole('heading', { name: 'Nunca coincidieron' })).toBeInTheDocument();
    expect(screen.getByText('0 episodios en común')).toBeInTheDocument();
    expect(
      screen.getByText(
        'Beth y Abadango no comparten ningún episodio. Probá cambiar uno de los dos.',
      ),
    ).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();

    await userEvent.click(screen.getByRole('button', { name: 'Cambiar #2' }));
    expect(useSelectionStore.getState()).toMatchObject({ activeSlot: 2, isPanelOpen: true });
  });

  it.each([
    ['loading', () => expect(screen.getAllByTestId('episode-row-skeleton')).toHaveLength(6)],
    ['offline', () => expect(screen.getByRole('status')).toHaveTextContent('sin conexión')],
    [
      'error',
      () => expect(screen.getByRole('alert')).toHaveTextContent('No pudimos cargar los episodios'),
    ],
  ] as const)('shows the %s state', (status, check) => {
    render(<SharedColumn comparison={comparison({ status, shared: [] })} />);
    check();
  });
});
