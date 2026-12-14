import type { Metadata } from 'next';
import { CompareScreen } from '@/components/compare-screen';

export const metadata: Metadata = {
  title: 'Comparar personajes',
};

export default function ComparePage() {
  return (
    <main className="h-dvh overflow-hidden bg-ink p-6">
      <div className="h-full rounded-window bg-grass p-6">
        <CompareScreen />
      </div>
    </main>
  );
}
