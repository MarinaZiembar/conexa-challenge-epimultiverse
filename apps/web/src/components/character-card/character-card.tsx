import { Badge } from '@epimultiverse/ui';
import Image from 'next/image';
import type { KeyboardEvent, Ref } from 'react';
import type { Character } from '@/features/characters';
import { useCharacterLabels } from '@/features/characters/use-character-labels';
import './character-card.styles.css';

export type CharacterCardProps = {
  character: Character;
  checked?: boolean;
  disabled?: boolean;
  disabledReason?: string;
  checkedLabel?: string;
  tabIndex?: number;
  buttonRef?: Ref<HTMLButtonElement>;
  onSelect: (character: Character) => void;
  onKeyDown?: (event: KeyboardEvent<HTMLButtonElement>) => void;
};

export function CharacterCard({
  character,
  checked = false,
  disabled = false,
  disabledReason,
  checkedLabel,
  tabIndex,
  buttonRef,
  onSelect,
  onKeyDown,
}: CharacterCardProps) {
  const labels = useCharacterLabels();
  const status = labels.status(character.status);
  const species = labels.species(character.species);
  const origin = labels.origin(character.origin);
  const label = [
    character.name,
    origin,
    status,
    species,
    disabled ? disabledReason : null,
    checked ? checkedLabel : null,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <button
      ref={buttonRef}
      type="button"
      role="radio"
      aria-checked={checked}
      aria-disabled={disabled}
      aria-label={label}
      tabIndex={tabIndex}
      className="character-card"
      onClick={() => !disabled && onSelect(character)}
      onKeyDown={onKeyDown}
    >
      <span className="character-card__image">
        <Image src={character.image} alt="" fill sizes="(max-width: 768px) 45vw, 200px" />
      </span>
      <span className="character-card__name" title={character.name}>
        {character.name}
      </span>
      <span className="character-card__origin" title={origin}>
        {origin}
      </span>
      <span className="character-card__badges" aria-hidden="true">
        <Badge status={character.status}>{status}</Badge>
      </span>
      {disabled && disabledReason && (
        <span className="character-card__lock" aria-hidden="true">
          {disabledReason}
        </span>
      )}
      {checked && (
        <span className="character-card__check" aria-hidden="true">
          {checkedLabel ?? '✓'}
        </span>
      )}
    </button>
  );
}
