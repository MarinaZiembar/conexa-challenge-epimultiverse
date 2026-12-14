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
  const clear = useSelectionStore((state) => state.clear);

  return (
    <div className="slot-card" data-compact={compact}>
      <span className="slot-card__avatar">
        <Image src={character.image} alt="" fill sizes={compact ? '86px' : '118px'} />
        <span className="slot-card__tag">{t('tag', { slot })}</span>
      </span>
      {!compact && (
        <div className="slot-card__info">
          <h2 className="slot-card__name">{character.name}</h2>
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
          <span aria-hidden="true">✎</span>
        </button>
        {!compact && (
          <button
            type="button"
            className="slot-card__remove"
            aria-label={t('remove', { slot })}
            onClick={() => clear(slot)}
          >
            <span aria-hidden="true">✕</span>
          </button>
        )}
      </div>
    </div>
  );
}
