'use client';

import { VisuallyHidden } from '@epimultiverse/ui';
import { useTranslations } from 'next-intl';
import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { SharedColumn } from '../shared-column';
import { SlotEmpty } from '../slot-empty';
import { SlotEpisodes } from '../slot-episodes';
import type { EpisodeComparisonResult } from '@/features/episodes';
import { useSelectionStore, type Slot } from '@/store/selection.store';
import './episode-tabs.styles.css';

type Tab = 'one' | 'shared' | 'two';

const TABS: Tab[] = ['one', 'shared', 'two'];
const SLOT_OF: Record<Exclude<Tab, 'shared'>, Slot> = { one: 1, two: 2 };

function SlotPanel({ slot, comparison }: { slot: Slot; comparison: EpisodeComparisonResult }) {
  const character = useSelectionStore((state) =>
    slot === 1 ? state.character1 : state.character2,
  );
  const other = useSelectionStore((state) => (slot === 1 ? state.character2 : state.character1));
  const isChoosing = useSelectionStore((state) => state.isPanelOpen && state.activeSlot === slot);
  const isLocked = useSelectionStore(
    (state) => slot === 2 && state.character1 === null && state.character2 === null,
  );

  if (!character) {
    return <SlotEmpty slot={slot} isLocked={isLocked} isChoosing={isChoosing} />;
  }
  return <SlotEpisodes slot={slot} character={character} other={other} comparison={comparison} />;
}

export function EpisodeTabs({ comparison }: { comparison: EpisodeComparisonResult }) {
  const t = useTranslations('tabs');
  const id = useId();
  const tabs = useRef<Record<Tab, HTMLButtonElement | null>>({
    one: null,
    shared: null,
    two: null,
  });
  const [selected, setSelected] = useState<Tab>(() => {
    const { character1, character2 } = useSelectionStore.getState();
    return character1 && character2 ? 'shared' : 'one';
  });

  const move = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (!step) {
      return;
    }
    event.preventDefault();
    const next = TABS[(index + step + TABS.length) % TABS.length] ?? 'shared';
    setSelected(next);
    tabs.current[next]?.focus();
  };

  return (
    <div className="episode-tabs">
      <div className="episode-tabs__list" role="tablist" aria-label={t('label')}>
        {TABS.map((tab, index) => (
          <button
            key={tab}
            ref={(element) => {
              tabs.current[tab] = element;
            }}
            type="button"
            role="tab"
            id={`${id}-${tab}-tab`}
            aria-controls={`${id}-${tab}-panel`}
            aria-selected={selected === tab}
            tabIndex={selected === tab ? 0 : -1}
            className="episode-tabs__tab"
            onClick={() => setSelected(tab)}
            onKeyDown={(event) => move(event, index)}
          >
            {tab === 'shared' ? (
              t('shared')
            ) : (
              <>
                <VisuallyHidden>{t('character')} </VisuallyHidden>#{SLOT_OF[tab]}
              </>
            )}
          </button>
        ))}
      </div>
      <div
        className="episode-tabs__panel"
        role="tabpanel"
        id={`${id}-${selected}-panel`}
        aria-labelledby={`${id}-${selected}-tab`}
      >
        {selected === 'shared' ? (
          <SharedColumn comparison={comparison} />
        ) : (
          <SlotPanel slot={SLOT_OF[selected]} comparison={comparison} />
        )}
      </div>
    </div>
  );
}
