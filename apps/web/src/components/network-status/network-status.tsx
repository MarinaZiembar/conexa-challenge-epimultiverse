'use client';

import { useTranslations } from 'next-intl';
import { useNetworkStatus } from '@/shared/providers/network-status-provider';
import './network-status.styles.css';

export function NetworkStatus() {
  const t = useTranslations('network');
  const { isOnline } = useNetworkStatus();

  return (
    <div className="network-status" role="status" data-offline={!isOnline}>
      {isOnline ? null : t('offline')}
    </div>
  );
}
