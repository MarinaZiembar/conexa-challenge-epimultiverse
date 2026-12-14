'use client';

import { CharacterPicker } from '../character-picker';
import { ComparisonSummary } from '../comparison-summary';
import { EpisodeTabs } from '../episode-tabs';
import { MiniSlots } from '../mini-slots';
import { SharedColumn } from '../shared-column';
import { SlotColumn } from '../slot-column';
import { Stepper } from '../stepper';
import { useEpisodeComparison, type EpisodeComparisonResult } from '@/features/episodes';
import { useIsDesktop } from '@/shared/hooks/use-media-query';
import { useSelectionStore, type Slot } from '@/store/selection.store';
import './compare-screen.styles.css';

type LayoutProps = {
  comparison: EpisodeComparisonResult;
  activeSlot: Slot | null;
};

function DesktopLayout({ comparison, activeSlot }: LayoutProps) {
  return (
    <div className="compare-screen__columns">
      <SlotColumn slot={1} comparison={comparison} />
      {activeSlot ? (
        <div className="compare-screen__panel">
          <CharacterPicker key={activeSlot} slot={activeSlot} />
        </div>
      ) : (
        <>
          <SharedColumn comparison={comparison} />
          <SlotColumn slot={2} comparison={comparison} />
        </>
      )}
    </div>
  );
}

function MobileLayout({ comparison, activeSlot }: LayoutProps) {
  return (
    <div className="compare-screen__mobile">
      <MiniSlots />
      <EpisodeTabs comparison={comparison} />
      {activeSlot && <CharacterPicker key={activeSlot} slot={activeSlot} sheet />}
    </div>
  );
}

export function CompareScreen() {
  const isDesktop = useIsDesktop();
  const comparison = useEpisodeComparison();
  const activeSlot = useSelectionStore((state) => (state.isPanelOpen ? state.activeSlot : null));
  const Layout = isDesktop ? DesktopLayout : MobileLayout;

  return (
    <div className="compare-screen">
      <div className="compare-screen__top">
        <Stepper />
        <ComparisonSummary comparison={comparison} />
      </div>
      <Layout comparison={comparison} activeSlot={activeSlot} />
    </div>
  );
}
