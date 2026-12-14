import { act, render, screen } from '@testing-library/react';
import { PortalCanvas } from './portal-canvas';
import { createPortalRenderer, type PortalRenderer } from '@/shared/portal/portal-renderer';
import { PORTAL_PALETTE, WINDOW_PALETTE } from '@/shared/portal/portal-shader';

jest.mock('@/shared/portal/portal-renderer', () => ({ createPortalRenderer: jest.fn() }));

const mockCreate = jest.mocked(createPortalRenderer);

function fakeGl(): jest.Mocked<PortalRenderer> {
  return { render: jest.fn(), resize: jest.fn(), dispose: jest.fn() };
}

beforeEach(() => {
  jest.useFakeTimers();
  mockCreate.mockReset();
});

afterEach(() => jest.useRealTimers());

describe('PortalCanvas', () => {
  it('keeps the CSS fallback when WebGL is not available', () => {
    mockCreate.mockReturnValue(null);
    render(<PortalCanvas palette="portal" />);
    const canvas = screen.getByTestId('portal-canvas');
    expect(canvas).toHaveAttribute('aria-hidden', 'true');
    expect(canvas).toHaveAttribute('data-palette', 'portal');
    expect(canvas).not.toHaveAttribute('data-ready');
  });

  it('uses the palette that was asked for', () => {
    mockCreate.mockReturnValue(fakeGl());
    render(<PortalCanvas palette="portal" />);
    expect(mockCreate).toHaveBeenCalledWith(expect.any(HTMLCanvasElement), PORTAL_PALETTE);
  });

  it('draws one still frame when it should not animate', () => {
    const gpu = fakeGl();
    mockCreate.mockReturnValue(gpu);
    render(<PortalCanvas animate={false} />);
    expect(mockCreate).toHaveBeenCalledWith(expect.any(HTMLCanvasElement), WINDOW_PALETTE);
    expect(screen.getByTestId('portal-canvas')).toHaveAttribute('data-ready', 'true');
    expect(gpu.resize).toHaveBeenCalled();
    act(() => jest.advanceTimersByTime(1000));
    expect(gpu.render).toHaveBeenCalledTimes(1);
  });

  it('animates at the requested frame rate and speed', () => {
    const gpu = fakeGl();
    mockCreate.mockReturnValue(gpu);
    render(<PortalCanvas fps={10} speed={0.5} />);
    act(() => jest.advanceTimersByTime(1000));
    const frames = gpu.render.mock.calls.length;
    expect(frames).toBeGreaterThan(5);
    expect(frames).toBeLessThan(15);
    const lastTime = gpu.render.mock.calls.at(-1)?.[0] ?? 0;
    expect(lastTime).toBeLessThanOrEqual(0.55);
  });

  it('eases the glow towards the new value', () => {
    const gpu = fakeGl();
    mockCreate.mockReturnValue(gpu);
    const { rerender } = render(<PortalCanvas fps={60} glow={0} />);
    rerender(<PortalCanvas fps={60} glow={1} />);
    act(() => jest.advanceTimersByTime(200));
    const glow = gpu.render.mock.calls.at(-1)?.[1] ?? 0;
    expect(glow).toBeGreaterThan(0);
    expect(glow).toBeLessThan(1);
  });

  it('stops and frees the gpu when unmounted', () => {
    const gpu = fakeGl();
    mockCreate.mockReturnValue(gpu);
    const { unmount } = render(<PortalCanvas />);
    unmount();
    const frames = gpu.render.mock.calls.length;
    act(() => jest.advanceTimersByTime(1000));
    expect(gpu.dispose).toHaveBeenCalled();
    expect(gpu.render).toHaveBeenCalledTimes(frames);
  });
});
