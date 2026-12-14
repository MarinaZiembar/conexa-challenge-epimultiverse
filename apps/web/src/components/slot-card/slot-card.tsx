'use client';

import { Badge } from '@epimultiverse/ui';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import type { Character } from '@/features/characters';
import { useCharacterLabels } from '@/features/characters/use-character-labels';
import { useSelectionStore, type Slot } from '@/store/selection.store';
import './slot-card.styles.css';

export type SlotCardProps = {
  slot: Slot;
  character: Character;
  isEditing?: boolean;
  compact?: boolean;
};

export function SlotCard({ slot, character, isEditing = false, compact = false }: SlotCardProps) {
  const t = useTranslations('slot');
  const labels = useCharacterLabels();
  const open = useSelectionStore((state) => state.open);

  return (
    <div className="slot-card" data-compact={compact}>
      <span className="slot-card__avatar">
        <Image src={character.image} alt="" fill sizes={compact ? '86px' : '118px'} />
        <span className="slot-card__tag">{t('tag', { slot })}</span>
      </span>
      {!compact && (
        <div className="slot-card__info">
          <div>
            <h2 className="slot-card__name">{character.name}</h2>
            {character.origin && (
              <p className="slot-card__origin">{labels.origin(character.origin)}</p>
            )}
          </div>
          <span className="slot-card__badges">
            <Badge status={character.status}>{labels.status(character.status)}</Badge>
            <Badge>{labels.species(character.species)}</Badge>
          </span>
        </div>
      )}
      <div className="slot-card__actions">
        <button
          type="button"
          className="slot-card__edit"
          aria-label={t('change', { slot })}
          aria-pressed={isEditing}
          onClick={() => open(slot)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M12 6v3l4-4-4-4v3c-4.42 0-8 3.58-8 8 0 1.57.46 3.03 1.24 4.26L6.7 14.8A5.87 5.87 0 0 1 6 12c0-3.31 2.69-6 6-6zm6.76 1.74L17.3 9.2c.44.84.7 1.79.7 2.8 0 3.31-2.69 6-6 6v-3l-4 4 4 4v-3c4.42 0 8-3.58 8-8 0-1.57-.46-3.03-1.24-4.26z" />
          </svg>
        </button>
      </div>
    </div>
  );
}
