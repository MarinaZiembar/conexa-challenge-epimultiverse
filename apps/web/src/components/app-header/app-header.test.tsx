import { screen } from '@testing-library/react';
import { axe } from '../../../test/axe';
import { render } from '../../../test/render';
import { AppHeader } from './app-header';

let mockPathname = '/compare';

jest.mock('@/i18n/navigation', () => ({
  Link: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
  usePathname: () => mockPathname,
  useRouter: () => ({ replace: jest.fn() }),
}));

jest.mock('@/shared/providers/preferences-provider', () => ({
  usePreferences: () => ({ reducedMotion: false, setReducedMotion: jest.fn() }),
}));

describe('AppHeader', () => {
  it('is a banner with a home link and the preferences', () => {
    mockPathname = '/compare';
    render(<AppHeader />);
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Epimultiverse, ir al inicio' })).toHaveAttribute(
      'href',
      '/',
    );
    expect(screen.getByRole('group', { name: 'Preferencias' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reducir movimiento' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Idioma' })).toBeInTheDocument();
  });

  it('hides the home link on the home page', () => {
    mockPathname = '/';
    render(<AppHeader />);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    mockPathname = '/compare';
    const { container } = render(<AppHeader />, { locale: 'en' });
    expect(screen.getByRole('link', { name: 'Epimultiverse, go to home' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
