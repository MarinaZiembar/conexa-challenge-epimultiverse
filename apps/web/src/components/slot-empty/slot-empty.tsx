'use client';

import { Button } from '@epimultiverse/ui';
import { useTranslations } from 'next-intl';
import { useSelectionStore, type Slot } from '@/store/selection.store';
import './slot-empty.styles.css';

export type SlotEmptyProps = {
  slot: Slot;
  isLocked: boolean;
  isChoosing: boolean;
};

export function SlotEmpty({ slot, isLocked, isChoosing }: SlotEmptyProps) {
  const t = useTranslations('slot');
  const open = useSelectionStore((state) => state.open);

  return (
    <div className="slot-empty" data-locked={isLocked} data-choosing={isChoosing}>
      <span className="slot-empty__circle" aria-hidden="true">
        +
      </span>
      <h2 className="slot-empty__title">{t('title', { slot })}</h2>
      {isChoosing ? (
        <p className="slot-empty__hint">
          {t('choosing')}
          <span aria-hidden="true"> →</span>
        </p>
      ) : (
        <>
          <p className="slot-empty__hint">{isLocked ? t('locked') : t('hint')}</p>
          <Button
            variant={isLocked ? 'ghost' : 'secondary'}
            disabled={isLocked}
            onClick={() => open(slot)}
          >
            {isLocked ? t('lockedButton') : t('choose')}
          </Button>
        </>
      )}
    </div>
  );
}
