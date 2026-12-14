import { Button, EmptyState, Skeleton, VisuallyHidden } from '@epimultiverse/ui';
import { useId } from 'react';
import { EpisodeList } from '../episode-list';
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

function countLabel(count: number) {
  return count === 1 ? '1 episodio' : `${count} episodios`;
}

function SectionBody({
  title,
  episodes,
  status,
  emptyMessage,
  onRetry,
}: Omit<EpisodeSectionProps, 'variant'>) {
  if (status === 'idle') {
    return (
      <p className="episode-section__hint">Elegí los dos personajes para ver sus episodios.</p>
    );
  }
  if (status === 'loading') {
    return (
      <div className="episode-section__skeletons">
        {SKELETONS.map((index) => (
          <Skeleton key={index} height="3.25rem" radius="1rem" />
        ))}
      </div>
    );
  }
  if (status === 'error') {
    return (
      <EmptyState
        title="No pudimos cargar los episodios"
        action={<Button onClick={onRetry}>Reintentar</Button>}
      />
    );
  }
  if (episodes.length === 0) {
    return <EmptyState title={emptyMessage} />;
  }
  return <EpisodeList episodes={episodes} label={`Episodios: ${title}`} />;
}

export function EpisodeSection({ variant, ...props }: EpisodeSectionProps) {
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
        {isSuccess ? `${props.title}: ${countLabel(count)}` : ''}
      </VisuallyHidden>
      <SectionBody {...props} />
    </section>
  );
}
