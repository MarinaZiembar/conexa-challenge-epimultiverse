import { EmptyState } from '@epimultiverse/ui';
import { useTranslations } from 'next-intl';
import './offline-notice.styles.css';

export function OfflineNotice() {
  const t = useTranslations('offline');

  return (
    <div className="offline-notice" role="status">
      <EmptyState
        icon="⚡"
        title={t('unavailableTitle')}
        description={t('unavailableDescription')}
      />
    </div>
  );
}
