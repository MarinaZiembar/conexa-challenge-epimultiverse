import { screen } from '@testing-library/react';
import { axe } from '../../../test/axe';
import { render } from '../../../test/render';
import { HomeHero } from './home-hero';

jest.mock('@/i18n/navigation', () => ({
  Link: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

describe('HomeHero', () => {
  it('has the title as the only h1, the subtitle and the start link', () => {
    render(<HomeHero />);
    expect(screen.getByRole('heading', { level: 1, name: 'Epimultiverse' })).toBeInTheDocument();
    expect(
      screen.getByText(
        'Compará en qué episodios coinciden dos personajes del multiverso de Rick and Morty',
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Comenzar' })).toHaveAttribute('href', '/compare');
  });

  it('keeps the portal stage out of the accessibility tree', () => {
    render(<HomeHero />);
    expect(screen.getByTestId('hero-stage')).toHaveAttribute('aria-hidden', 'true');
  });

  it('is translated and has no accessibility violations', async () => {
    const { container } = render(<HomeHero />, { locale: 'en' });
    expect(screen.getByRole('link', { name: 'Start' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
