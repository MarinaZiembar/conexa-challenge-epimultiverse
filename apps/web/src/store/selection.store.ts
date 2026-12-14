import { create } from 'zustand';
import { createJSONStorage, devtools, persist } from 'zustand/middleware';
import type { Character } from '@/features/characters';

export type Slot = 1 | 2;

type SelectionData = {
  character1: Character | null;
  character2: Character | null;
};

type SelectionState = SelectionData & {
  activeSlot: Slot | null;
  isPanelOpen: boolean;
  select: (slot: Slot, character: Character) => void;
  clear: (slot?: Slot) => void;
  swap: () => void;
  open: (slot: Slot) => void;
  close: () => void;
};

const STORAGE_KEY = 'epimultiverse-selection';
const STORAGE_VERSION = 1;
const EMPTY: SelectionData = { character1: null, character2: null };

const keyOf = (slot: Slot) => (slot === 1 ? 'character1' : 'character2');
const otherOf = (slot: Slot): Slot => (slot === 1 ? 2 : 1);

export function migrateSelection(persisted: unknown, version: number): SelectionData {
  if (version !== STORAGE_VERSION || !persisted || typeof persisted !== 'object') {
    return EMPTY;
  }

  return { ...EMPTY, ...(persisted as Partial<SelectionData>) };
}

export const useSelectionStore = create<SelectionState>()(
  devtools(
    persist(
      (set, get) => ({
        ...EMPTY,
        activeSlot: null,
        isPanelOpen: false,

        select: (slot, character) => {
          const other = get()[keyOf(otherOf(slot))];

          if (other?.id === character.id) {
            return;
          }

          const nextSlot = other ? null : otherOf(slot);
          set({ [keyOf(slot)]: character, activeSlot: nextSlot, isPanelOpen: nextSlot !== null });
        },

        clear: (slot) => {
          if (slot) {
            set({ [keyOf(slot)]: null });
            return;
          }

          set({ ...EMPTY, activeSlot: null, isPanelOpen: false });
        },

        swap: () =>
          set(({ character1, character2 }) => ({ character1: character2, character2: character1 })),

        open: (slot) => set({ activeSlot: slot, isPanelOpen: true }),

        close: () => set({ activeSlot: null, isPanelOpen: false }),
      }),
      {
        name: STORAGE_KEY,
        version: STORAGE_VERSION,
        storage: createJSONStorage(() => localStorage),
        partialize: ({ character1, character2 }) => ({ character1, character2 }),
        migrate: migrateSelection,
        skipHydration: true,
      },
    ),
    { name: 'selection', enabled: process.env.NODE_ENV === 'development' },
  ),
);

export const useCharacter1 = () => useSelectionStore((state) => state.character1);
export const useCharacter2 = () => useSelectionStore((state) => state.character2);
export const useBothSelected = () =>
  useSelectionStore((state) => state.character1 !== null && state.character2 !== null);
export const useActiveSlot = () => useSelectionStore((state) => state.activeSlot);
export const useIsPanelOpen = () => useSelectionStore((state) => state.isPanelOpen);
