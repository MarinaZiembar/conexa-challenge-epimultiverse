'use client';

import { SlotCard } from '../slot-card';
import { useSelectionStore, type Slot } from '@/store/selection.store';
import './mini-slots.styles.css';

function MiniSlot({ slot }: { slot: Slot }) {
  const character = useSelectionStore((state) =>
    slot === 1 ? state.character1 : state.character2,
  );

  if (!character) {
    return (
      <span className="mini-slots__empty" aria-hidden="true">
        #{slot}
      </span>
    );
  }
  return <SlotCard slot={slot} character={character} compact />;
}

export function MiniSlots() {
  return (
    <div className="mini-slots">
      <MiniSlot slot={1} />
      <span className="mini-slots__symbol" aria-hidden="true">
        +
      </span>
      <MiniSlot slot={2} />
    </div>
  );
}
