import { Button, EmptyState, Skeleton, VisuallyHidden } from '@epimultiverse/ui';
import { useTranslations } from 'next-intl';
import { useId } from 'react';
import { EpisodeList } from '../episode-list';
import { OfflineNotice } from '../offline-notice';
import type { ComparisonStatus, Episode } from '@/features/episodes';
import './episode-section.styles.css';

export type EpisodeSectionVariant = 'onlyA' | 'shared' | 'onlyB';

export type EpisodeSectionProps = {
  variant: EpisodeSectionVariant;
  title: string;
  episodes: Episode[];
  status: ComparisonStatus;
  emptyMessage: string;
  onRetry: () => void;
};

const SKELETONS = [1, 2, 3, 4];

function SectionBody({
  title,
  episodes,
  status,
  emptyMessage,
  onRetry,
}: Omit<EpisodeSectionProps, 'variant'>) {
  const t = useTranslations('episodes');
  const tCommon = useTranslations('common');

  if (status === 'loading') {
    return (
      <div className="episode-section__skeletons">
        {SKELETONS.map((index) => (
          <Skeleton key={index} height="3.25rem" radius="1rem" />
        ))}
      </div>
    );
  }
  if (status === 'offline') {
    return <OfflineNotice />;
  }
  if (status === 'error') {
    return (
      <EmptyState
        title={t('errorTitle')}
        action={<Button onClick={onRetry}>{tCommon('retry')}</Button>}
      />
    );
  }
  if (episodes.length === 0) {
    return <EmptyState title={emptyMessage} />;
  }
  return <EpisodeList episodes={episodes} label={t('listLabel', { title })} />;
}

export function EpisodeSection({ variant, ...props }: EpisodeSectionProps) {
  const t = useTranslations('episodes');
  const titleId = useId();
  const isSuccess = props.status === 'success';
  const count = props.episodes.length;

  return (
    <section
      className={`episode-section episode-section--${variant}`}
      aria-labelledby={titleId}
      aria-busy={props.status === 'loading'}
    >
      <header className="episode-section__header">
        <h2 id={titleId} className="episode-section__title">
          {props.title}
        </h2>
        {isSuccess && (
          <span className="episode-section__count" aria-hidden="true">
            {count}
          </span>
        )}
      </header>
      <VisuallyHidden aria-live="polite">
        {isSuccess ? t('announcement', { title: props.title, count }) : ''}
      </VisuallyHidden>
      <SectionBody {...props} />
    </section>
  );
}
