import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { render } from '../../../test/render';
import { HomeCta } from './home-cta';
import { useExperienceStore } from '@/store/experience.store';

let mockReducedMotion = false;
const mockClicks = jest.fn();

jest.mock('@/i18n/navigation', () => ({
  Link: ({
    href,
    children,
    onClick,
    ...props
  }: {
    href: string;
    children: ReactNode;
    onClick: (event: { defaultPrevented: boolean }) => void;
  }) => (
    <a
      href={href}
      {...props}
      onClick={(event) => {
        onClick(event as never);
        mockClicks(event.defaultPrevented);
        event.preventDefault();
      }}
    >
      {children}
    </a>
  ),
}));
jest.mock('@/shared/providers/preferences-provider', () => ({
  usePreferences: () => ({ reducedMotion: mockReducedMotion }),
}));

beforeEach(() => {
  mockClicks.mockClear();
  mockReducedMotion = false;
  useExperienceStore.setState({ phase: 'home', sceneReady: true });
});

describe('HomeCta', () => {
  it('starts the portal transition when the scene is ready', async () => {
    render(<HomeCta className="cta" />);
    await userEvent.click(screen.getByRole('link', { name: 'Comenzar' }));
    expect(mockClicks).toHaveBeenCalledWith(true);
    expect(useExperienceStore.getState().phase).toBe('entering');
  });

  it.each([
    ['motion is reduced', () => (mockReducedMotion = true)],
    ['the scene is not ready', () => useExperienceStore.setState({ sceneReady: false })],
  ])('navigates normally when %s', async (_, setup) => {
    setup();
    render(<HomeCta className="cta" />);
    await userEvent.click(screen.getByRole('link', { name: 'Comenzar' }));
    expect(mockClicks).toHaveBeenCalledWith(false);
    expect(useExperienceStore.getState().phase).toBe('home');
  });
});
