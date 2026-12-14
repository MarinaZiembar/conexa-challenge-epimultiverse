import { useTranslations } from 'next-intl';
import './wordmark.styles.css';

type WordmarkProps = {
  as?: 'h1' | 'p';
  className?: string;
};

export function Wordmark({ as: Tag = 'h1', className = '' }: WordmarkProps) {
  const t = useTranslations('common');
  return <Tag className={`wordmark ${className}`.trim()}>{t('appName')}</Tag>;
}
