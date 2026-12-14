'use client';

import { Button } from '@epimultiverse/ui';
import { Serwist } from '@serwist/window';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { reloadPage } from '@/shared/lib/reload-page';
import './update-prompt.styles.css';

export const SW_URL = '/serwist/sw.js';

function createWorker(enabled: boolean) {
  if (!enabled || typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return null;
  }

  return new Serwist(SW_URL, { scope: '/', type: 'module' });
}

export function UpdatePrompt({
  enabled = process.env.NODE_ENV === 'production',
}: {
  enabled?: boolean;
}) {
  const t = useTranslations('update');
  const [serwist] = useState(() => createWorker(enabled));
  const [isWaiting, setIsWaiting] = useState(false);

  useEffect(() => {
    if (!serwist) {
      return;
    }

    serwist.addEventListener('waiting', () => setIsWaiting(true));
    serwist.addEventListener('controlling', (event) => {
      if (event.isUpdate) {
        reloadPage();
      }
    });
    void serwist.register();
  }, [serwist]);

  return (
    <div className="update-prompt" role="status" data-visible={isWaiting}>
      {isWaiting && (
        <>
          <span>{t('message')}</span>
          <Button size="sm" variant="secondary" onClick={() => serwist?.messageSkipWaiting()}>
            {t('reload')}
          </Button>
        </>
      )}
    </div>
  );
}
