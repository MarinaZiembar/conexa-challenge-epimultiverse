'use client';

import { Button, VisuallyHidden } from '@epimultiverse/ui';
import { useId } from 'react';
import type { Character } from '@/features/characters';
import {
  useCharacter1,
  useCharacter2,
  useSelectionStore,
  type Slot,
} from '@/store/selection.store';
import './selection-guide.styles.css';

type Step = {
  slot: Slot;
  character: Character | null;
  locked: boolean;
};

export function pendingMessage(steps: Step[]) {
  const pending = steps.filter((step) => !step.character).map((step) => `#${step.slot}`);
  return pending.length > 1
    ? `Faltan elegir los personajes ${pending.join(' y ')}.`
    : `Falta elegir el personaje ${pending.join('')}.`;
}

export function SelectionGuide() {
  const titleId = useId();
  const character1 = useCharacter1();
  const character2 = useCharacter2();
  const open = useSelectionStore((state) => state.open);
  const steps: Step[] = [
    { slot: 1, character: character1, locked: false },
    { slot: 2, character: character2, locked: character1 === null && character2 === null },
  ];

  return (
    <section className="selection-guide" aria-labelledby={titleId}>
      <h2 id={titleId} className="selection-guide__title">
        Elegí dos personajes para comparar
      </h2>
      <p className="selection-guide__message" aria-live="polite">
        {pendingMessage(steps)}
      </p>
      <ol className="selection-guide__steps">
        {steps.map(({ slot, character, locked }) => (
          <li key={slot} className="selection-guide__step" data-done={character !== null}>
            <span className="selection-guide__icon" aria-hidden="true">
              {character ? '✓' : '○'}
            </span>
            <span className="selection-guide__text">
              {character ? `Personaje #${slot}: ${character.name}` : `Elegí el personaje #${slot}`}
              <VisuallyHidden>{character ? ' (listo)' : ' (pendiente)'}</VisuallyHidden>
            </span>
            {!character && (
              <Button size="sm" disabled={locked} onClick={() => open(slot)}>
                Elegir el personaje #{slot}
              </Button>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
