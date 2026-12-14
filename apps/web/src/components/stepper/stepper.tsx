'use client';

import { VisuallyHidden } from '@epimultiverse/ui';
import { useTranslations } from 'next-intl';
import { useSelectionStore, type Slot } from '@/store/selection.store';
import './stepper.styles.css';

type StepNumber = 1 | 2 | 3;
type StepState = 'done' | 'current' | 'pending';

type StepInput = {
  hasCharacter1: boolean;
  hasCharacter2: boolean;
  editingSlot: Slot | null;
};

const currentStep = ({ hasCharacter1, hasCharacter2, editingSlot }: StepInput): StepNumber => {
  if (editingSlot) {
    return editingSlot;
  }
  if (!hasCharacter1) {
    return 1;
  }
  return hasCharacter2 ? 3 : 2;
};

export function getSteps(input: StepInput): Record<StepNumber, StepState> {
  const current = currentStep(input);
  const isDone = (step: StepNumber, hasCharacter: boolean) =>
    hasCharacter && step !== current ? 'done' : 'pending';

  return {
    1: current === 1 ? 'current' : isDone(1, input.hasCharacter1),
    2: current === 2 ? 'current' : isDone(2, input.hasCharacter2),
    3: current === 3 ? 'current' : 'pending',
  };
}

const STEPS: StepNumber[] = [1, 2, 3];

export function Stepper() {
  const t = useTranslations('stepper');
  const hasCharacter1 = useSelectionStore((state) => state.character1 !== null);
  const hasCharacter2 = useSelectionStore((state) => state.character2 !== null);
  const editingSlot = useSelectionStore((state) => (state.isPanelOpen ? state.activeSlot : null));
  const steps = getSteps({ hasCharacter1, hasCharacter2, editingSlot });
  const names = { 1: t('step1'), 2: t('step2'), 3: t('step3') };
  const current = STEPS.find((step) => steps[step] === 'current') ?? 1;

  return (
    <>
      <ol className="stepper" aria-label={t('label')}>
        {STEPS.map((step) => (
          <li
            key={step}
            className="stepper__step"
            data-state={steps[step]}
            aria-current={steps[step] === 'current' ? 'step' : undefined}
          >
            {steps[step] === 'done' && <span aria-hidden="true">✓</span>}
            {step}
            <span className="stepper__name">· {names[step]}</span>
            {steps[step] === 'done' && <VisuallyHidden> {t('done')}</VisuallyHidden>}
          </li>
        ))}
      </ol>
      <VisuallyHidden aria-live="polite">
        {t('status', { current, name: names[current] })}
      </VisuallyHidden>
    </>
  );
}
