import { screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { axe } from '../../../test/axe';
import { mockMatchMedia } from '../../../test/match-media';
import { render } from '../../../test/render';
import { HomeHero } from './home-hero';
import { PreferencesProvider } from '@/shared/providers/preferences-provider';

jest.mock('@/i18n/navigation', () => ({
  Link: ({ href, children, ...props }: { href: string; children: ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
  useRouter: () => ({ push: jest.fn() }),
}));

const wrapper = ({ children }: { children: ReactNode }) => (
  <PreferencesProvider>{children}</PreferencesProvider>
);

beforeEach(() => mockMatchMedia(false));

describe('HomeHero', () => {
  it('has the title as the only h1, the subtitle and the start link', () => {
    render(<HomeHero />, { wrapper });
    expect(screen.getByRole('heading', { level: 1, name: 'Epimultiverse' })).toBeInTheDocument();
    expect(
      screen.getByText(
        'Compará en qué episodios coinciden dos personajes del multiverso de Rick and Morty',
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Comenzar' })).toHaveAttribute('href', '/compare');
  });

  it('describes the 3D scene in text and hides the decorative portal', () => {
    render(<HomeHero />, { wrapper });
    expect(
      screen.getByText(/Una pistola de portales flota en el espacio/i, { exact: false }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('hero-portal')).toHaveAttribute('aria-hidden', 'true');
  });

  it('is translated and has no accessibility violations', async () => {
    const { container } = render(<HomeHero />, { wrapper, locale: 'en' });
    expect(screen.getByRole('link', { name: 'Start' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
