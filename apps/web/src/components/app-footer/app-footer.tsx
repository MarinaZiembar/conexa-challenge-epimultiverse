import { useTranslations } from 'next-intl';
import './app-footer.styles.css';

export function AppFooter() {
  const t = useTranslations('footer');

  return (
    <footer className="app-footer">
      <p className="app-footer__text">
        {t.rich('data', {
          api: (chunks) => (
            <a className="app-footer__link" href="https://rickandmortyapi.com" lang="en">
              {chunks}
            </a>
          ),
        })}
      </p>
      <p className="app-footer__text">{t('challenge')}</p>
    </footer>
  );
}
