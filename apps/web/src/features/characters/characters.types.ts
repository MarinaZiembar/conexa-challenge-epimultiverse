export type ApiInfo = {
  count: number;
  pages: number;
  next: string | null;
  prev: string | null;
};

export type ApiPage<T> = {
  info: ApiInfo;
  results: T[];
};

export type ApiCharacter = {
  id: number;
  name: string;
  status: 'Alive' | 'Dead' | 'unknown';
  species: string;
  type: string;
  gender: string;
  image: string;
  origin: { name: string; url: string };
  episode: string[];
  url: string;
  created: string;
};

export type CharacterStatus = 'alive' | 'dead' | 'unknown';

export type Character = {
  id: number;
  name: string;
  status: CharacterStatus;
  species: string;
  image: string;
  origin: string;
  episodeIds: number[];
};

export type CharactersPage = {
  characters: Character[];
  totalPages: number;
  totalCount: number;
};
