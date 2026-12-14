import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { NetworkStatusProvider, useNetworkStatus } from './network-status-provider';

const wrapper = ({ children }: { children: ReactNode }) => (
  <NetworkStatusProvider>{children}</NetworkStatusProvider>
);

function setOnline(value: boolean) {
  jest.spyOn(navigator, 'onLine', 'get').mockReturnValue(value);
  window.dispatchEvent(new Event(value ? 'online' : 'offline'));
}

afterEach(() => jest.restoreAllMocks());

describe('NetworkStatusProvider', () => {
  it('reports online by default', () => {
    const { result } = renderHook(() => useNetworkStatus(), { wrapper });
    expect(result.current.isOnline).toBe(true);
  });

  it('updates when the connection goes offline and back online', () => {
    const { result } = renderHook(() => useNetworkStatus(), { wrapper });

    act(() => setOnline(false));
    expect(result.current.isOnline).toBe(false);

    act(() => setOnline(true));
    expect(result.current.isOnline).toBe(true);
  });

  it('throws a clear error outside the provider', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => renderHook(() => useNetworkStatus())).toThrow(
      'useNetworkStatus must be used within a NetworkStatusProvider',
    );
  });
});
