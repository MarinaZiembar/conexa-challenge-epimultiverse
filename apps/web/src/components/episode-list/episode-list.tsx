import { EpisodeItem } from '../episode-item';
import type { Episode } from '@/features/episodes';
import './episode-list.styles.css';

export type EpisodeListTone = 'light' | 'ink';

export type EpisodeListProps = {
  episodes: Episode[];
  label: string;
  tone?: EpisodeListTone;
};

export function EpisodeList({ episodes, label, tone = 'light' }: EpisodeListProps) {
  return (
    <div className="episode-list" role="region" aria-label={label} tabIndex={0} data-tone={tone}>
      <ul className="episode-list__items">
        {episodes.map((episode) => (
          <EpisodeItem key={episode.id} episode={episode} />
        ))}
      </ul>
    </div>
  );
}
