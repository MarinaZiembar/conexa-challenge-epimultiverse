'use client';

import { Button, VisuallyHidden } from '@epimultiverse/ui';
import { useTranslations } from 'next-intl';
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

export function pendingSlots(steps: Step[]) {
  return steps.filter((step) => !step.character).map((step) => step.slot);
}

export function SelectionGuide() {
  const t = useTranslations('guide');
  const titleId = useId();
  const character1 = useCharacter1();
  const character2 = useCharacter2();
  const open = useSelectionStore((state) => state.open);
  const steps: Step[] = [
    { slot: 1, character: character1, locked: false },
    { slot: 2, character: character2, locked: character1 === null && character2 === null },
  ];
  const [firstPending = 1, ...otherPending] = pendingSlots(steps);
  const message =
    otherPending.length > 0 ? t('missingBoth') : t('missingOne', { slot: firstPending });

  return (
    <section className="selection-guide" aria-labelledby={titleId}>
      <h2 id={titleId} className="selection-guide__title">
        {t('title')}
      </h2>
      <p className="selection-guide__message" aria-live="polite">
        {message}
      </p>
      <ol className="selection-guide__steps">
        {steps.map(({ slot, character, locked }) => (
          <li key={slot} className="selection-guide__step" data-done={character !== null}>
            <span className="selection-guide__icon" aria-hidden="true">
              {character ? '✓' : '○'}
            </span>
            <span className="selection-guide__text">
              {character ? t('done', { slot, name: character.name }) : t('pending', { slot })}
              <VisuallyHidden> {character ? t('doneStatus') : t('pendingStatus')}</VisuallyHidden>
            </span>
            {!character && (
              <Button size="sm" disabled={locked} onClick={() => open(slot)}>
                {t('choose', { slot })}
              </Button>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
