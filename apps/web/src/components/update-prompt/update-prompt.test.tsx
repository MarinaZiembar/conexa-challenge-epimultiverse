import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from '../../../test/axe';
import { render } from '../../../test/render';
import { SW_URL, UpdatePrompt } from './update-prompt';
import { reloadPage } from '@/shared/lib/reload-page';

jest.mock('@/shared/lib/reload-page', () => ({ reloadPage: jest.fn() }));

type Listener = (event: { isUpdate?: boolean }) => void;

const mockListeners: Record<string, Listener> = {};
const mockRegister = jest.fn();
const mockSkipWaiting = jest.fn();
const mockConstructor = jest.fn();

jest.mock('@serwist/window', () => ({
  Serwist: jest.fn().mockImplementation((url: string, options: unknown) => {
    mockConstructor(url, options);
    return {
      addEventListener: (type: string, listener: Listener) => {
        mockListeners[type] = listener;
      },
      register: mockRegister,
      messageSkipWaiting: mockSkipWaiting,
    };
  }),
}));

const emit = (type: string, event: { isUpdate?: boolean } = {}) => {
  act(() => mockListeners[type]?.(event));
};

beforeAll(() => {
  Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: {} });
});

beforeEach(() => {
  jest.clearAllMocks();
  Object.keys(mockListeners).forEach((key) => delete mockListeners[key]);
});

describe('UpdatePrompt', () => {
  it('does not register the service worker when disabled', () => {
    render(<UpdatePrompt enabled={false} />);
    expect(mockRegister).not.toHaveBeenCalled();
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('does nothing when the browser has no service workers (regression)', () => {
    const original = Object.getOwnPropertyDescriptor(navigator, 'serviceWorker');
    Object.defineProperty(navigator, 'serviceWorker', { configurable: true, value: undefined });
    expect(() => render(<UpdatePrompt enabled />)).not.toThrow();
    expect(mockRegister).not.toHaveBeenCalled();
    if (original) {
      Object.defineProperty(navigator, 'serviceWorker', original);
    }
  });

  it('registers the service worker and stays quiet until there is an update', () => {
    render(<UpdatePrompt enabled />);
    expect(mockConstructor).toHaveBeenCalledWith(SW_URL, { scope: '/', type: 'module' });
    expect(mockRegister).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('offers to reload when a new version is waiting', async () => {
    const { container } = render(<UpdatePrompt enabled />);
    emit('waiting');

    expect(screen.getByRole('status')).toHaveTextContent('Hay una nueva versión de Epimultiverse.');
    expect(await axe(container)).toHaveNoViolations();

    await userEvent.click(screen.getByRole('button', { name: 'Recargar' }));
    expect(mockSkipWaiting).toHaveBeenCalledTimes(1);
  });

  it('reloads only when the new version takes control', () => {
    render(<UpdatePrompt enabled />, { locale: 'en' });

    emit('controlling', { isUpdate: false });
    expect(reloadPage).not.toHaveBeenCalled();

    emit('controlling', { isUpdate: true });
    expect(reloadPage).toHaveBeenCalledTimes(1);
  });
});
