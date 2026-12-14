import { Button, EmptyState } from '@epimultiverse/ui';
import { useTranslations } from 'next-intl';
import './error-state.styles.css';

export type ErrorStateProps = {
  title: string;
  description?: string;
  onRetry: () => void;
};

export function ErrorState({ title, description, onRetry }: ErrorStateProps) {
  const t = useTranslations('common');

  return (
    <div className="error-state" role="alert">
      <EmptyState
        icon="!"
        title={title}
        description={description}
        action={<Button onClick={onRetry}>{t('retry')}</Button>}
      />
    </div>
  );
}
