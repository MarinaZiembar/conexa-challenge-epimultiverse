import Link from 'next/link';
import { Wordmark } from '@/components/wordmark';

export default function HomePage() {
  return (
    <main className="grid h-dvh place-content-center place-items-center gap-10 overflow-hidden bg-space p-6">
      <Wordmark />
      <Link
        href="/compare"
        className="rounded-full bg-acid-green px-8 py-4 text-sm font-semibold tracking-widest text-ink uppercase"
      >
        Comenzar
      </Link>
    </main>
  );
}
