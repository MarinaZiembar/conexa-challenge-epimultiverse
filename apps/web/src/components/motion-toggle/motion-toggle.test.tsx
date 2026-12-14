import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { axe } from '../../../test/axe';
import { mockMatchMedia } from '../../../test/match-media';
import { render } from '../../../test/render';
import { MotionToggle } from './motion-toggle';
import { PreferencesProvider } from '@/shared/providers/preferences-provider';

const wrapper = ({ children }: { children: ReactNode }) => (
  <PreferencesProvider>{children}</PreferencesProvider>
);

beforeEach(() => localStorage.clear());

describe('MotionToggle', () => {
  it('starts pressed when the system asks for reduced motion', () => {
    mockMatchMedia(true);
    render(<MotionToggle />, { wrapper });
    expect(screen.getByRole('button', { name: 'Reducir movimiento' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('toggles the preference', async () => {
    mockMatchMedia(false);
    render(<MotionToggle />, { wrapper });
    const toggle = screen.getByRole('button', { name: 'Reducir movimiento' });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');

    await userEvent.click(toggle);

    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement).toHaveAttribute('data-reduced-motion', 'true');
  });

  it('has no accessibility violations', async () => {
    mockMatchMedia(false);
    const { container } = render(<MotionToggle />, { wrapper, locale: 'en' });
    expect(screen.getByRole('button', { name: 'Reduce motion' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
