'use client';

import { useTranslations } from 'next-intl';
import { EpisodeSection } from '../episode-section';
import { SelectionGuide } from '../selection-guide';
import { useEpisodeComparison } from '@/features/episodes';
import { useCharacter1, useCharacter2 } from '@/store/selection.store';
import './episodes-board.styles.css';

export function EpisodesBoard() {
  const t = useTranslations('episodes');
  const { onlyA, shared, onlyB, status, refetch } = useEpisodeComparison();
  const character1 = useCharacter1();
  const character2 = useCharacter2();

  if (!character1 || !character2) {
    return <SelectionGuide />;
  }

  const name1 = character1.name;
  const name2 = character2.name;

  return (
    <div className="episodes-board">
      <EpisodeSection
        variant="onlyA"
        title={t('onlyTitle', { name: name1 })}
        episodes={onlyA}
        status={status}
        emptyMessage={t('onlyEmpty', { name: name1, other: name2 })}
        onRetry={refetch}
      />
      <EpisodeSection
        variant="shared"
        title={t('sharedTitle', { first: name1, second: name2 })}
        episodes={shared}
        status={status}
        emptyMessage={t('sharedEmpty')}
        onRetry={refetch}
      />
      <EpisodeSection
        variant="onlyB"
        title={t('onlyTitle', { name: name2 })}
        episodes={onlyB}
        status={status}
        emptyMessage={t('onlyEmpty', { name: name2, other: name1 })}
        onRetry={refetch}
      />
    </div>
  );
}
