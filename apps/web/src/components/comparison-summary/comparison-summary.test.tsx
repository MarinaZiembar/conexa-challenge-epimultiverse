import { act, screen } from '@testing-library/react';
import { makeCharacter } from '../../../test/make-character';
import { render } from '../../../test/render';
import { ComparisonSummary } from './comparison-summary';
import type { EpisodeComparisonResult } from '@/features/episodes';
import { useSelectionStore } from '@/store/selection.store';

const episode = (id: number) => ({ id, code: `S01E0${id}`, name: `Episode ${id}`, airDate: '' });

const comparison = (overrides: Partial<EpisodeComparisonResult> = {}): EpisodeComparisonResult => ({
  allA: [],
  allB: [],
  onlyA: [episode(1), episode(2)],
  shared: [episode(3)],
  onlyB: [],
  bothSelected: true,
  status: 'success',
  refetch: jest.fn(),
  ...overrides,
});

beforeEach(() => {
  localStorage.clear();
  act(() => useSelectionStore.getState().clear());
});

describe('ComparisonSummary', () => {
  it('is an empty status until both characters are compared', () => {
    render(<ComparisonSummary comparison={comparison({ status: 'loading' })} />);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('summarizes the comparison', () => {
    act(() => {
      useSelectionStore.getState().select(1, { ...makeCharacter(1), name: 'Rick' });
      useSelectionStore.getState().select(2, { ...makeCharacter(2), name: 'Morty' });
    });
    render(<ComparisonSummary comparison={comparison()} />, { locale: 'en' });
    expect(screen.getByRole('status')).toHaveTextContent(
      'Rick ⟷ Morty: 2 only Rick · 1 together · 0 only Morty',
    );
  });
});
