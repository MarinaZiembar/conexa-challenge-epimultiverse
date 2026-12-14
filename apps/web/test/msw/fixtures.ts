import type { ApiCharacter } from '@/features/characters/characters.types';
import type { ApiEpisode } from '@/features/episodes/episodes.types';

const API = 'https://rickandmortyapi.com/api';

export function makeApiCharacter(id: number, episodes: number[] = [1]): ApiCharacter {
  return {
    id,
    name: `Character ${id}`,
    status: 'Alive',
    species: 'Human',
    type: '',
    gender: 'unknown',
    image: `${API}/character/avatar/${id}.jpeg`,
    origin: { name: 'Earth (C-137)', url: `${API}/location/1` },
    episode: episodes.map((episode) => `${API}/episode/${episode}`),
    url: `${API}/character/${id}`,
    created: '2017-11-04T18:48:46.250Z',
  };
}

export function makeApiEpisode(id: number): ApiEpisode {
  return {
    id,
    name: `Episode ${id}`,
    air_date: 'December 2, 2013',
    episode: `S01E${String(id).padStart(2, '0')}`,
    characters: [],
    url: `${API}/episode/${id}`,
    created: '2017-11-10T12:56:33.798Z',
  };
}

export function makeApiPage(page: number, pages = 3) {
  return {
    info: {
      count: pages * 2,
      pages,
      next: page < pages ? `${API}/character?page=${page + 1}` : null,
      prev: page > 1 ? `${API}/character?page=${page - 1}` : null,
    },
    results: [makeApiCharacter(page * 10 + 1), makeApiCharacter(page * 10 + 2)],
  };
}
