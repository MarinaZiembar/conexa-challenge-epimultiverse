import { useTranslations } from 'next-intl';
import './app-footer.styles.css';

export const REPO_URL = 'https://github.com/MarinaZiembar/conexa-challenge-epimultiverse';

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
        <span aria-hidden="true"> · </span>
        {t('author')}
        <span aria-hidden="true"> · </span>
        <a className="app-footer__link" href={REPO_URL}>
          {t('repo')}
        </a>
      </p>
    </footer>
  );
}
