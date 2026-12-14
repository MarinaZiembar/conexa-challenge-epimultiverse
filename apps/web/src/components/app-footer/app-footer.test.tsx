import { screen } from '@testing-library/react';
import { axe } from '../../../test/axe';
import { render } from '../../../test/render';
import { AppFooter, REPO_URL } from './app-footer';

describe('AppFooter', () => {
  it('is a contentinfo landmark with the credits', () => {
    render(<AppFooter />);
    const footer = screen.getByRole('contentinfo');
    expect(footer).toHaveTextContent('Datos: The Rick and Morty API');
    expect(footer).toHaveTextContent('Diseño y desarrollo: Marina Ziembar · 2026');
  });

  it('links to the API, marked as English, and to the repository', () => {
    render(<AppFooter />);
    const api = screen.getByRole('link', { name: 'The Rick and Morty API' });
    expect(api).toHaveAttribute('lang', 'en');
    expect(api).toHaveAttribute('href', 'https://rickandmortyapi.com');
    expect(screen.getByRole('link', { name: 'Código en GitHub' })).toHaveAttribute(
      'href',
      REPO_URL,
    );
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<AppFooter />, { locale: 'en' });
    expect(screen.getByRole('link', { name: 'Code on GitHub' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
