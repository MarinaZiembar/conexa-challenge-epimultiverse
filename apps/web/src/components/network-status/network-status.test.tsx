import { act, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { axe } from '../../../test/axe';
import { render } from '../../../test/render';
import { NetworkStatus } from './network-status';
import { NetworkStatusProvider } from '@/shared/providers/network-status-provider';

const wrapper = ({ children }: { children: ReactNode }) => (
  <NetworkStatusProvider>{children}</NetworkStatusProvider>
);

const setOnline = (online: boolean) => {
  jest.spyOn(navigator, 'onLine', 'get').mockReturnValue(online);
  act(() => {
    window.dispatchEvent(new Event(online ? 'online' : 'offline'));
  });
};

afterEach(() => jest.restoreAllMocks());

describe('NetworkStatus', () => {
  it('is an empty status region while online', () => {
    render(<NetworkStatus />, { wrapper });
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('announces when the connection is lost and clears it when it comes back', () => {
    render(<NetworkStatus />, { wrapper });

    setOnline(false);
    expect(screen.getByRole('status')).toHaveTextContent(
      'Estás sin conexión. Podés seguir viendo lo que ya cargaste.',
    );

    setOnline(true);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('has no accessibility violations while offline', async () => {
    const { container } = render(<NetworkStatus />, { wrapper, locale: 'en' });
    setOnline(false);
    expect(screen.getByRole('status')).toHaveTextContent("You're offline.", {
      normalizeWhitespace: true,
    });
    expect(await axe(container)).toHaveNoViolations();
  });
});
