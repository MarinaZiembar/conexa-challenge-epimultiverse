import { render, screen } from '@testing-library/react';
import { PortalCanvas } from './portal-canvas';
import { createPortalRenderer } from '@/shared/portal/portal-renderer';
import { PORTAL_PALETTE } from '@/shared/portal/portal-shader';

describe('PortalCanvas', () => {
  it('keeps the CSS fallback when WebGL is not available', () => {
    const getContext = jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    render(<PortalCanvas palette="portal" />);
    const canvas = screen.getByTestId('portal-canvas');
    expect(canvas).toHaveAttribute('aria-hidden', 'true');
    expect(canvas).toHaveAttribute('data-palette', 'portal');
    expect(canvas).not.toHaveAttribute('data-ready');
    getContext.mockRestore();
  });

  it('does not create a renderer without a WebGL context', () => {
    const canvas = document.createElement('canvas');
    jest.spyOn(canvas, 'getContext').mockReturnValue(null);
    expect(createPortalRenderer(canvas, PORTAL_PALETTE)).toBeNull();
  });
});
