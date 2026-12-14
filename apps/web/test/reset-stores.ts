import { useExperienceStore } from '@/store/experience.store';
import { useSelectionStore } from '@/store/selection.store';

export function resetStores() {
  useSelectionStore.setState(useSelectionStore.getInitialState(), true);
  useExperienceStore.setState(useExperienceStore.getInitialState(), true);
}
