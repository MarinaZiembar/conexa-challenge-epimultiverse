import { useRef, type KeyboardEvent } from 'react';
import { CharacterCard } from '../character-card';
import type { Character } from '@/features/characters';
import './character-grid.styles.css';

export type CharacterGridProps = {
  characters: Character[];
  label: string;
  selectedId?: number;
  disabledId?: number;
  disabledReason?: string;
  checkedLabel?: string;
  onSelect: (character: Character) => void;
};

const MOVES: Record<string, (index: number, last: number) => number> = {
  ArrowRight: (index, last) => Math.min(index + 1, last),
  ArrowDown: (index, last) => Math.min(index + 1, last),
  ArrowLeft: (index) => Math.max(index - 1, 0),
  ArrowUp: (index) => Math.max(index - 1, 0),
  Home: () => 0,
  End: (_, last) => last,
};

export function CharacterGrid({
  characters,
  label,
  selectedId,
  disabledId,
  disabledReason,
  checkedLabel,
  onSelect,
}: CharacterGridProps) {
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const selectedIndex = characters.findIndex((character) => character.id === selectedId);
  const focusIndex = Math.max(selectedIndex, 0);

  const handleKeyDown = (index: number) => (event: KeyboardEvent<HTMLButtonElement>) => {
    const move = MOVES[event.key];

    if (!move) {
      return;
    }

    event.preventDefault();
    cards.current[move(index, characters.length - 1)]?.focus();
  };

  return (
    <div role="radiogroup" aria-label={label} className="character-grid">
      {characters.map((character, index) => (
        <CharacterCard
          key={character.id}
          character={character}
          checked={character.id === selectedId}
          disabled={character.id === disabledId}
          disabledReason={disabledReason}
          checkedLabel={checkedLabel}
          tabIndex={index === focusIndex ? 0 : -1}
          buttonRef={(element) => {
            cards.current[index] = element;
          }}
          onSelect={onSelect}
          onKeyDown={handleKeyDown(index)}
        />
      ))}
    </div>
  );
}
