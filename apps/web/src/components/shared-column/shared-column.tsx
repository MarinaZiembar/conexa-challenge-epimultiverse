'use client';

import { useTranslations } from 'next-intl';
import { useId } from 'react';
import { EpisodeList } from '../episode-list';
import { EpisodeListSkeleton } from '../episode-list-skeleton';
import { ErrorState } from '../error-state';
import { OfflineNotice } from '../offline-notice';
import { VennIcon } from '../venn-icon';
import type { EpisodeComparisonResult } from '@/features/episodes';
import { useAnimatedNumber } from '@/shared/hooks/use-animated-number';
import { useCharacter1, useCharacter2, useSelectionStore } from '@/store/selection.store';
import './shared-column.styles.css';

type SharedView = 'waiting' | 'loading' | 'offline' | 'error' | 'empty' | 'list';

export function sharedView({ bothSelected, status, shared }: EpisodeComparisonResult): SharedView {
  if (!bothSelected) {
    return 'waiting';
  }
  if (status === 'loading' || status === 'offline' || status === 'error') {
    return status;
  }
  return shared.length === 0 ? 'empty' : 'list';
}

type NamesProps = { first: string; second: string };

function Waiting() {
  const t = useTranslations('shared');
  const titleId = useId();

  return (
    <section className="shared-column" data-view="waiting" aria-labelledby={titleId}>
      <div className="shared-column__center">
        <VennIcon />
        <h2 id={titleId} className="shared-column__big">
          {t('waitingTitle')}
        </h2>
        <p className="shared-column__text">{t('waitingDescription')}</p>
      </div>
    </section>
  );
}

function NeverMet({ first, second }: NamesProps) {
  const t = useTranslations('shared');
  const open = useSelectionStore((state) => state.open);
  const titleId = useId();

  return (
    <section className="shared-column" data-view="empty" aria-labelledby={titleId}>
      <div className="shared-column__center">
        <VennIcon />
        <p className="shared-column__eyebrow">{t('emptyCount')}</p>
        <h2 id={titleId} className="shared-column__big">
          {t('emptyTitle')}
        </h2>
        <p className="shared-column__text">{t('emptyDescription', { first, second })}</p>
        <div className="shared-column__actions">
          {([1, 2] as const).map((slot) => (
            <button
              key={slot}
              type="button"
              className="shared-column__change"
              onClick={() => open(slot)}
            >
              <span aria-hidden="true">✎ </span>
              {t('change', { slot })}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

type ResultsProps = {
  comparison: EpisodeComparisonResult;
  view: Exclude<SharedView, 'waiting' | 'empty'>;
  first: string;
  second: string;
};

function Results({ comparison, view, first, second }: ResultsProps) {
  const t = useTranslations('shared');
  const tEpisodes = useTranslations('episodes');
  const titleId = useId();
  const title = t('title', { count: comparison.shared.length });
  const displayedTitle = t('title', { count: useAnimatedNumber(comparison.shared.length) });

  return (
    <section
      className="shared-column"
      data-view={view}
      aria-labelledby={titleId}
      aria-busy={view === 'loading'}
    >
      <header className="shared-column__header">
        <h2 id={titleId} className="shared-column__title">
          {displayedTitle}
        </h2>
        <p className="shared-column__pair">{t('pair', { first, second })}</p>
      </header>
      {view === 'loading' && <EpisodeListSkeleton />}
      {view === 'offline' && <OfflineNotice />}
      {view === 'error' && (
        <ErrorState title={tEpisodes('errorTitle')} onRetry={comparison.refetch} />
      )}
      {view === 'list' && (
        <EpisodeList
          episodes={comparison.shared}
          tone="ink"
          label={tEpisodes('listLabel', { title })}
        />
      )}
    </section>
  );
}

export function SharedColumn({ comparison }: { comparison: EpisodeComparisonResult }) {
  const first = useCharacter1()?.name ?? '';
  const second = useCharacter2()?.name ?? '';
  const view = sharedView(comparison);

  if (view === 'waiting') {
    return <Waiting />;
  }
  if (view === 'empty') {
    return <NeverMet first={first} second={second} />;
  }
  return <Results comparison={comparison} view={view} first={first} second={second} />;
}
