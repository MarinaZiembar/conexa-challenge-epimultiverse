import { Skeleton } from '@epimultiverse/ui';
import './episode-list-skeleton.styles.css';

const ROWS = [1, 2, 3, 4, 5, 6];

export function EpisodeListSkeleton() {
  return (
    <div className="episode-list-skeleton" data-testid="episode-list-skeleton">
      {ROWS.map((row) => (
        <Skeleton key={row} height="2.75rem" radius="1rem" data-testid="episode-row-skeleton" />
      ))}
    </div>
  );
}
