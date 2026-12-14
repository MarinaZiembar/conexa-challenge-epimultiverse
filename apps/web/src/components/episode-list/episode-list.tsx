import { EpisodeItem } from '../episode-item';
import type { Episode } from '@/features/episodes';
import './episode-list.styles.css';

export type EpisodeListProps = {
  episodes: Episode[];
  label: string;
};

export function EpisodeList({ episodes, label }: EpisodeListProps) {
  return (
    <div className="episode-list" role="region" aria-label={label} tabIndex={0}>
      <ul className="episode-list__items">
        {episodes.map((episode) => (
          <EpisodeItem key={episode.id} episode={episode} />
        ))}
      </ul>
    </div>
  );
}
