'use client';

import { CharacterPicker } from '../character-picker';
import { CharacterSlot } from '../character-slot';
import { EpisodesBoard } from '../episodes-board';
import { useSelectionStore } from '@/store/selection.store';
import './compare-screen.styles.css';

export function CompareScreen() {
  const activeSlot = useSelectionStore((state) => (state.isPanelOpen ? state.activeSlot : null));

  return (
    <div className="compare-screen">
      <div className="compare-screen__slots">
        <CharacterSlot slot={1} />
        <CharacterSlot slot={2} />
      </div>
      <div className="compare-screen__panel">
        {activeSlot ? <CharacterPicker key={activeSlot} slot={activeSlot} /> : <EpisodesBoard />}
      </div>
    </div>
  );
}
