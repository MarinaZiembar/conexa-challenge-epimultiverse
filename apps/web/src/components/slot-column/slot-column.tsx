'use client';

import { useTranslations } from 'next-intl';
import { SlotCard } from '../slot-card';
import { SlotEmpty } from '../slot-empty';
import { SlotEpisodes } from '../slot-episodes';
import type { EpisodeComparisonResult } from '@/features/episodes';
import { useSelectionStore, type Slot } from '@/store/selection.store';
import './slot-column.styles.css';

export type SlotColumnProps = {
  slot: Slot;
  comparison: EpisodeComparisonResult;
};

export function SlotColumn({ slot, comparison }: SlotColumnProps) {
  const t = useTranslations('slot');
  const character = useSelectionStore((state) =>
    slot === 1 ? state.character1 : state.character2,
  );
  const other = useSelectionStore((state) => (slot === 1 ? state.character2 : state.character1));
  const isChoosing = useSelectionStore((state) => state.isPanelOpen && state.activeSlot === slot);
  const isLocked = useSelectionStore(
    (state) => slot === 2 && state.character1 === null && state.character2 === null,
  );

  return (
    <section
      className="slot-column"
      aria-label={t('title', { slot })}
      data-state={character ? 'pinned' : 'empty'}
      data-editing={Boolean(character) && isChoosing}
    >
      {character ? (
        <>
          <SlotCard slot={slot} character={character} isEditing={isChoosing} />
          {isChoosing && <p className="slot-column__hint">{t('editing')}</p>}
          <div className="slot-column__episodes">
            <SlotEpisodes slot={slot} character={character} other={other} comparison={comparison} />
          </div>
        </>
      ) : (
        <SlotEmpty slot={slot} isLocked={isLocked} isChoosing={isChoosing} />
      )}
    </section>
  );
}
