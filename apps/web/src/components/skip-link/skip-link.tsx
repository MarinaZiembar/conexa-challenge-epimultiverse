import { useTranslations } from 'next-intl';
import './skip-link.styles.css';

export const MAIN_ID = 'main';

export function SkipLink() {
  const t = useTranslations('a11y');

  return (
    <a className="skip-link" href={`#${MAIN_ID}`}>
      {t('skipToContent')}
    </a>
  );
}
