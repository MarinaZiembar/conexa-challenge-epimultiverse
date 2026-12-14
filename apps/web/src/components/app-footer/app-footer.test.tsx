import { screen } from '@testing-library/react';
import { axe } from '../../../test/axe';
import { render } from '../../../test/render';
import { AppFooter } from './app-footer';

describe('AppFooter', () => {
  it('is a contentinfo landmark with the credits', () => {
    render(<AppFooter />);
    expect(screen.getByRole('contentinfo')).toHaveTextContent('Datos de The Rick and Morty API');
    expect(screen.getByText('Challenge técnico para Cliente X')).toBeInTheDocument();
  });

  it('marks the API name as English', () => {
    render(<AppFooter />);
    const link = screen.getByRole('link', { name: 'The Rick and Morty API' });
    expect(link).toHaveAttribute('lang', 'en');
    expect(link).toHaveAttribute('href', 'https://rickandmortyapi.com');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<AppFooter />, { locale: 'en' });
    expect(screen.getByText('Technical challenge for Client X')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
