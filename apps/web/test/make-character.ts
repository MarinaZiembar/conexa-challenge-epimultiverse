import type { Character } from '@/features/characters';

export function makeCharacter(id: number, episodeIds: number[] = [1]): Character {
  return {
    id,
    name: `Character ${id}`,
    status: 'alive',
    species: 'Human',
    image: `https://rickandmortyapi.com/api/character/avatar/${id}.jpeg`,
    origin: 'Earth (C-137)',
    episodeIds,
  };
}
