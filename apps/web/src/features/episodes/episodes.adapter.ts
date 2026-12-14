import type { ApiEpisode, Episode } from './episodes.types';

export function toEpisode(api: ApiEpisode): Episode {
  return {
    id: api.id,
    name: api.name,
    code: api.episode,
    airDate: api.air_date,
  };
}

export function toEpisodeList(data: ApiEpisode | ApiEpisode[]): Episode[] {
  const list = Array.isArray(data) ? data : [data];
  return list.map(toEpisode).sort((a, b) => a.id - b.id);
}
