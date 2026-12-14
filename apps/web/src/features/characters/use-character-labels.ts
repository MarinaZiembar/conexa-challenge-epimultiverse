import { useTranslations } from 'next-intl';
import type { CharacterStatus } from './characters.types';

const SPECIES_KEYS = {
  Human: 'human',
  Alien: 'alien',
  Humanoid: 'humanoid',
  Robot: 'robot',
  Animal: 'animal',
  'Mythological Creature': 'mythologicalCreature',
  Cronenberg: 'cronenberg',
  Disease: 'disease',
  Poopybutthole: 'poopybutthole',
  unknown: 'unknown',
} as const;

type KnownSpecies = keyof typeof SPECIES_KEYS;

const isKnownSpecies = (species: string): species is KnownSpecies => species in SPECIES_KEYS;

export function useCharacterLabels() {
  const t = useTranslations('character');

  return {
    status: (status: CharacterStatus) => t(`status.${status}`),
    species: (species: string) =>
      isKnownSpecies(species) ? t(`species.${SPECIES_KEYS[species]}`) : species,
    origin: (origin?: string) => (!origin || origin === 'unknown' ? t('unknownOrigin') : origin),
  };
}
