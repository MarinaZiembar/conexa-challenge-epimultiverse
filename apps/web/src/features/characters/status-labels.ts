import type { CharacterStatus } from './characters.types';

export const STATUS_LABELS: Record<CharacterStatus, string> = {
  alive: 'Vivo',
  dead: 'Muerto',
  unknown: 'Desconocido',
};
