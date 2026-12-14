'use client';

import { EmptyState } from '@epimultiverse/ui';
import { useTranslations } from 'next-intl';
import { useId } from 'react';
import { EpisodeList } from '../episode-list';
import { EpisodeListSkeleton } from '../episode-list-skeleton';
import { ErrorState } from '../error-state';
import { OfflineNotice } from '../offline-notice';
import type { Character } from '@/features/characters';
import type { Episode, EpisodeComparisonResult } from '@/features/episodes';
import { useAnimatedNumber } from '@/shared/hooks/use-animated-number';
import type { Slot } from '@/store/selection.store';
import './slot-episodes.styles.css';

export type SlotEpisodesProps = {
  slot: Slot;
  character: Character;
  other: Character | null;
  comparison: EpisodeComparisonResult;
};

type BodyProps = {
  comparison: EpisodeComparisonResult;
  episodes: Episode[];
  title: string;
  emptyMessage: string;
};

function SlotEpisodesBody({ comparison, episodes, title, emptyMessage }: BodyProps) {
  const t = useTranslations('episodes');

  if (comparison.status === 'loading') {
    return <EpisodeListSkeleton />;
  }
  if (comparison.status === 'offline') {
    return <OfflineNotice />;
  }
  if (comparison.status === 'error') {
    return <ErrorState title={t('errorTitle')} onRetry={comparison.refetch} />;
  }
  if (episodes.length === 0) {
    return <EmptyState className="slot-episodes__empty" title={emptyMessage} headingLevel={4} />;
  }
  return <EpisodeList episodes={episodes} label={t('listLabel', { title })} />;
}

export function SlotEpisodes({ slot, character, other, comparison }: SlotEpisodesProps) {
  const t = useTranslations('episodes');
  const titleId = useId();
  const all = slot === 1 ? comparison.allA : comparison.allB;
  const only = slot === 1 ? comparison.onlyA : comparison.onlyB;
  const isComparing = comparison.bothSelected && other !== null;
  const episodes = isComparing ? only : all;
  const titleFor = (value: number) =>
    isComparing ? t('only', { slot, count: value }) : t('all', { count: value });
  const title = titleFor(episodes.length);
  const displayedTitle = titleFor(useAnimatedNumber(episodes.length));

  return (
    <section className="slot-episodes" aria-labelledby={titleId}>
      <header className="slot-episodes__header">
        <h3 id={titleId} className="slot-episodes__title">
          {displayedTitle}
        </h3>
      </header>
      <SlotEpisodesBody
        comparison={comparison}
        episodes={episodes}
        title={title}
        emptyMessage={t('emptyOnly', { name: character.name, other: other?.name ?? '' })}
      />
    </section>
  );
}
