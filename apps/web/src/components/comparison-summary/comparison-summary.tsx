'use client';

import { useTranslations } from 'next-intl';
import type { EpisodeComparisonResult } from '@/features/episodes';
import { useCharacter1, useCharacter2 } from '@/store/selection.store';
import './comparison-summary.styles.css';

export const SUMMARY_ID = 'comparison-summary';

export function ComparisonSummary({ comparison }: { comparison: EpisodeComparisonResult }) {
  const t = useTranslations('summary');
  const first = useCharacter1()?.name;
  const second = useCharacter2()?.name;
  const isReady = Boolean(first && second) && comparison.status === 'success';

  return (
    <p id={SUMMARY_ID} className="comparison-summary" role="status" tabIndex={-1}>
      {isReady
        ? t('text', {
            first: first ?? '',
            second: second ?? '',
            onlyA: comparison.onlyA.length,
            shared: comparison.shared.length,
            onlyB: comparison.onlyB.length,
          })
        : null}
    </p>
  );
}
