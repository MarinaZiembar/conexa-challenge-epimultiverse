import type { ApiCharacter } from '@/features/characters/characters.types';
import type { ApiEpisode } from '@/features/episodes/episodes.types';

const API = 'https://rickandmortyapi.com/api';

type CharacterSeed = Pick<ApiCharacter, 'id' | 'name' | 'status' | 'species'> & {
  origin: string;
  episodes: number[];
};

const CHARACTERS: CharacterSeed[] = [
  {
    id: 1,
    name: 'Rick Sanchez',
    origin: 'Earth (C-137)',
    status: 'Alive',
    species: 'Human',
    episodes: range(1, 13),
  },
  {
    id: 2,
    name: 'Morty Smith',
    origin: 'unknown',
    status: 'Alive',
    species: 'Human',
    episodes: range(1, 13),
  },
  {
    id: 3,
    name: 'Summer Smith',
    origin: 'Earth (Replacement Dimension)',
    status: 'Alive',
    species: 'Human',
    episodes: range(6, 12),
  },
  {
    id: 4,
    name: 'Beth Smith',
    origin: 'Earth (Replacement Dimension)',
    status: 'Alive',
    species: 'Human',
    episodes: range(6, 12),
  },
  {
    id: 5,
    name: 'Jerry Smith',
    origin: 'Earth (Replacement Dimension)',
    status: 'Alive',
    species: 'Human',
    episodes: range(6, 13),
  },
  {
    id: 7,
    name: 'Abradolf Lincler',
    origin: 'Earth (Replacement Dimension)',
    status: 'unknown',
    species: 'Human',
    episodes: [10, 11],
  },
  {
    id: 47,
    name: 'Birdperson',
    origin: 'Bird World',
    status: 'Alive',
    species: 'Alien',
    episodes: [11],
  },
  {
    id: 242,
    name: 'Mr. Meeseeks',
    origin: 'Mr. Meeseeks Box',
    status: 'unknown',
    species: 'Humanoid',
    episodes: [5, 10, 13],
  },
];

const EPISODES: [string, string, string][] = [
  ['Pilot', 'December 2, 2013', 'S01E01'],
  ['Lawnmower Dog', 'December 9, 2013', 'S01E02'],
  ['Anatomy Park', 'December 16, 2013', 'S01E03'],
  ['M. Night Shaym-Aliens!', 'January 13, 2014', 'S01E04'],
  ['Meeseeks and Destroy', 'January 20, 2014', 'S01E05'],
  ['Rick Potion #9', 'January 27, 2014', 'S01E06'],
  ['Raising Gazorpazorp', 'March 10, 2014', 'S01E07'],
  ['Rixty Minutes', 'March 17, 2014', 'S01E08'],
  ['Something Ricked This Way Comes', 'March 24, 2014', 'S01E09'],
  ['Close Rick-counters of the Rick Kind', 'April 7, 2014', 'S01E10'],
  ['Ricksy Business', 'April 14, 2014', 'S01E11'],
  ['A Rickle in Time', 'July 26, 2015', 'S02E01'],
  ['Mortynight Run', 'August 2, 2015', 'S02E02'],
];

export const PAGE_SIZE = 4;

function range(from: number, to: number) {
  return Array.from({ length: to - from + 1 }, (_, index) => from + index);
}

function toApiCharacter({ episodes, origin, ...seed }: CharacterSeed): ApiCharacter {
  return {
    ...seed,
    origin: { name: origin, url: '' },
    type: '',
    gender: 'unknown',
    image: `${API}/character/avatar/${seed.id}.jpeg`,
    episode: episodes.map((episode) => `${API}/episode/${episode}`),
    url: `${API}/character/${seed.id}`,
    created: '2017-11-04T18:48:46.250Z',
  };
}

export const API_CHARACTERS = CHARACTERS.map(toApiCharacter);

export const characterByName = (name: string) =>
  API_CHARACTERS.find((character) => character.name === name)!;

export function apiEpisode(id: number): ApiEpisode {
  const [name, airDate, code] = EPISODES[id - 1] ?? [`Episode ${id}`, 'December 2, 2013', 'S00E00'];
  return {
    id,
    name,
    air_date: airDate,
    episode: code,
    characters: [],
    url: `${API}/episode/${id}`,
    created: '2017-11-10T12:56:33.798Z',
  };
}

export function apiCharacterPage(page: number, name = '') {
  const matches = API_CHARACTERS.filter((character) =>
    character.name.toLowerCase().includes(name.toLowerCase()),
  );
  const pages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE));
  return {
    info: {
      count: matches.length,
      pages,
      next: page < pages ? `${API}/character?page=${page + 1}` : null,
      prev: page > 1 ? `${API}/character?page=${page - 1}` : null,
    },
    results: matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
  };
}
