'use client';

import { EpisodeSection } from '../episode-section';
import { useEpisodeComparison } from '@/features/episodes';
import { useCharacter1, useCharacter2 } from '@/store/selection.store';
import './episodes-board.styles.css';

export function EpisodesBoard() {
  const { onlyA, shared, onlyB, status, refetch } = useEpisodeComparison();
  const name1 = useCharacter1()?.name ?? 'Personaje #1';
  const name2 = useCharacter2()?.name ?? 'Personaje #2';

  return (
    <div className="episodes-board">
      <EpisodeSection
        variant="onlyA"
        title={`Sólo ${name1}`}
        episodes={onlyA}
        status={status}
        emptyMessage={`${name1} no tiene episodios sin ${name2}`}
        onRetry={refetch}
      />
      <EpisodeSection
        variant="shared"
        title={`${name1} y ${name2}`}
        episodes={shared}
        status={status}
        emptyMessage="Estos personajes nunca coincidieron en un episodio"
        onRetry={refetch}
      />
      <EpisodeSection
        variant="onlyB"
        title={`Sólo ${name2}`}
        episodes={onlyB}
        status={status}
        emptyMessage={`${name2} no tiene episodios sin ${name1}`}
        onRetry={refetch}
      />
    </div>
  );
}
