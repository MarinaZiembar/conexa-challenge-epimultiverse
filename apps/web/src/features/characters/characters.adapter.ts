import type { ApiCharacter, Character, CharacterStatus } from './characters.types';
import { extractIdFromUrl } from '@/shared/lib/extract-id-from-url';

const STATUS: Record<ApiCharacter['status'], CharacterStatus> = {
  Alive: 'alive',
  Dead: 'dead',
  unknown: 'unknown',
};

export function toCharacter(api: ApiCharacter): Character {
  return {
    id: api.id,
    name: api.name,
    status: STATUS[api.status] ?? 'unknown',
    species: api.species,
    image: api.image,
    origin: api.origin?.name ?? 'unknown',
    episodeIds: api.episode.map(extractIdFromUrl).filter(Number.isInteger),
  };
}
