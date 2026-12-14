import { render, screen } from '@testing-library/react';
import { axe } from '../../test/axe';
import { Skeleton } from './skeleton';

describe('Skeleton', () => {
  it('is hidden from assistive technologies', () => {
    render(<Skeleton data-testid="skeleton" />);
    expect(screen.getByTestId('skeleton')).toHaveAttribute('aria-hidden', 'true');
  });

  it('uses the given dimensions', () => {
    render(<Skeleton data-testid="skeleton" width={120} height="2rem" radius={16} />);
    expect(screen.getByTestId('skeleton')).toHaveStyle({
      width: '120px',
      height: '2rem',
      borderRadius: '16px',
    });
  });

  it('fills the available width by default', () => {
    render(<Skeleton data-testid="skeleton" className="extra" />);
    expect(screen.getByTestId('skeleton')).toHaveStyle({ width: '100%' });
    expect(screen.getByTestId('skeleton')).toHaveClass('ui-skeleton', 'extra');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<Skeleton width="10rem" height="2rem" />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
