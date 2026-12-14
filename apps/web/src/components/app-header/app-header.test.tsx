import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from '../../../test/axe';
import { render } from '../../../test/render';
import { AppHeader } from './app-header';
import { TRANSITION, useExperienceStore } from '@/store/experience.store';

let mockPathname = '/compare';
let mockReducedMotion = false;
const mockPush = jest.fn();

jest.mock('@/i18n/navigation', () => ({
  Link: ({ href, children, ...props }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
  usePathname: () => mockPathname,
  useRouter: () => ({ replace: jest.fn(), push: mockPush }),
}));

jest.mock('@/shared/providers/preferences-provider', () => ({
  usePreferences: () => ({ reducedMotion: mockReducedMotion, setReducedMotion: jest.fn() }),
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

  describe('going back home', () => {
    const appWindow = document.createElement('div');

    beforeEach(() => {
      mockPathname = '/compare';
      mockPush.mockClear();
      appWindow.id = 'app-window';
      document.body.append(appWindow);
      useExperienceStore.setState({ phase: 'app', cover: 'hidden', rect: null });
    });

    afterEach(() => {
      appWindow.remove();
      mockReducedMotion = false;
    });

    it('expands the window into the portal before navigating', async () => {
      jest.useFakeTimers();
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
      render(<AppHeader />);
      await user.click(screen.getByRole('link', { name: 'Epimultiverse, ir al inicio' }));
      expect(useExperienceStore.getState()).toMatchObject({ phase: 'leaving', cover: 'window' });
      act(() => jest.advanceTimersByTime(TRANSITION.reveal));
      expect(useExperienceStore.getState().cover).toBe('full');
      expect(mockPush).toHaveBeenCalledWith('/');
      jest.useRealTimers();
    });

    it('uses the plain link with reduced motion', async () => {
      mockReducedMotion = true;
      render(<AppHeader />);
      await userEvent.click(screen.getByRole('link', { name: 'Epimultiverse, ir al inicio' }));
      expect(useExperienceStore.getState().phase).toBe('app');
      expect(mockPush).not.toHaveBeenCalled();
    });
  });
});
