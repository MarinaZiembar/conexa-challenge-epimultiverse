import { toEpisodeList } from './episodes.adapter';
import type { ApiEpisode, Episode } from './episodes.types';
import { API_URL, getJson } from '@/shared/lib/http';

async function fetchByIds(ids: number[], signal?: AbortSignal): Promise<Episode[]> {
  if (ids.length === 0) {
    return [];
  }

  const data = await getJson<ApiEpisode | ApiEpisode[]>(
    `${API_URL}/episode/${ids.join(',')}`,
    signal,
  );
  return toEpisodeList(data);
}

export const episodesApi = { fetchByIds };
