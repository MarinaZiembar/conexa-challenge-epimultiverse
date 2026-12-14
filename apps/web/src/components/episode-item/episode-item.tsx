import type { Episode } from '@/features/episodes';
import './episode-item.styles.css';

export type EpisodeItemProps = {
  episode: Episode;
};

export function EpisodeItem({ episode }: EpisodeItemProps) {
  return (
    <li className="episode-item">
      <span className="episode-item__code">{episode.code}</span>
      <span className="episode-item__name">{episode.name}</span>
      <span className="episode-item__date">{episode.airDate}</span>
    </li>
  );
}
