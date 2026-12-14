import { useFormatter } from 'next-intl';
import type { Episode } from '@/features/episodes';
import { parseAirDate } from '@/features/episodes/parse-air-date';
import './episode-item.styles.css';

export type EpisodeItemProps = {
  episode: Episode;
};

export function EpisodeItem({ episode }: EpisodeItemProps) {
  const format = useFormatter();
  const date = parseAirDate(episode.airDate);

  return (
    <li className="episode-item">
      <span className="episode-item__code">{episode.code}</span>
      <span className="episode-item__text">
        <span className="episode-item__name">{episode.name}</span>
        {date ? (
          <time className="episode-item__date" dateTime={date.toISOString().slice(0, 10)}>
            {format.dateTime(date, { dateStyle: 'long' })}
          </time>
        ) : (
          <span className="episode-item__date">{episode.airDate}</span>
        )}
      </span>
    </li>
  );
}
