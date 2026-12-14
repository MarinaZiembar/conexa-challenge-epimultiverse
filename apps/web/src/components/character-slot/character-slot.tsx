'use client';

import { Badge, Button } from '@epimultiverse/ui';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useCharacterLabels } from '@/features/characters/use-character-labels';
import { useSelectionStore, type Slot } from '@/store/selection.store';
import './character-slot.styles.css';

export type CharacterSlotProps = {
  slot: Slot;
};

export function CharacterSlot({ slot }: CharacterSlotProps) {
  const character = useSelectionStore((state) =>
    slot === 1 ? state.character1 : state.character2,
  );
  const isActive = useSelectionStore((state) => state.isPanelOpen && state.activeSlot === slot);
  const isLocked = useSelectionStore((state) => slot === 2 && state.character1 === null);
  const open = useSelectionStore((state) => state.open);
  const clear = useSelectionStore((state) => state.clear);
  const t = useTranslations('slot');
  const labels = useCharacterLabels();
  const title = t('title', { slot });

  if (!character) {
    return (
      <section
        className="character-slot character-slot--empty"
        aria-label={title}
        data-active={isActive}
      >
        <h2 className="character-slot__title">{title}</h2>
        <p className="character-slot__hint">{isLocked ? t('locked') : t('hint')}</p>
        <Button variant="secondary" disabled={isLocked || isActive} onClick={() => open(slot)}>
          {isActive ? t('choosing') : t('choose')}
        </Button>
      </section>
    );
  }

  return (
    <section className="character-slot" aria-label={title} data-active={isActive}>
      <div className="character-slot__card">
        <span className="character-slot__avatar">
          <Image src={character.image} alt="" fill sizes="120px" />
        </span>
        <div className="character-slot__info">
          <span className="character-slot__tag">#{slot}</span>
          <h2 className="character-slot__name">{character.name}</h2>
          <span className="character-slot__badges">
            <Badge status={character.status}>{labels.status(character.status)}</Badge>
            <Badge>{labels.species(character.species)}</Badge>
          </span>
        </div>
        <div className="character-slot__actions">
          <Button size="sm" onClick={() => open(slot)} aria-label={t('change', { slot })}>
            ✎
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => clear(slot)}
            aria-label={t('remove', { slot })}
          >
            ✕
          </Button>
        </div>
      </div>
    </section>
  );
}
