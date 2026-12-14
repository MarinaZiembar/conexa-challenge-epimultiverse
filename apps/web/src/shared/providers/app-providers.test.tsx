import { useQueryClient } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import { mockMatchMedia } from '../../../test/match-media';
import { AppProviders } from './app-providers';
import { useNetworkStatus } from './network-status-provider';
import { usePreferences } from './preferences-provider';
import { useSelectionStore } from '@/store/selection.store';

function Probe() {
  useQueryClient();
  const { reducedMotion } = usePreferences();
  const { isOnline } = useNetworkStatus();
  return <p>{`motion:${String(reducedMotion)} online:${String(isOnline)}`}</p>;
}

describe('AppProviders', () => {
  it('provides query client, preferences and network status', () => {
    mockMatchMedia(false);
    render(
      <AppProviders>
        <Probe />
      </AppProviders>,
    );
    expect(screen.getByText('motion:false online:true')).toBeInTheDocument();
  });

  it('restores the persisted selection on mount', async () => {
    mockMatchMedia(false);
    const character = {
      id: 7,
      name: 'Character 7',
      status: 'alive',
      species: 'Human',
      image: '',
      episodeIds: [],
    };
    localStorage.setItem(
      'epimultiverse-selection',
      JSON.stringify({ state: { character1: character, character2: null }, version: 1 }),
    );

    render(
      <AppProviders>
        <p>app</p>
      </AppProviders>,
    );

    await waitFor(() => expect(useSelectionStore.getState().character1?.id).toBe(7));
  });
});
