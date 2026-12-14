import { render, screen } from '@testing-library/react';
import { axe } from '../../test/axe';
import { Badge } from './badge';

describe('Badge', () => {
  it('shows the status text with a decorative icon', () => {
    render(<Badge status="alive">Alive</Badge>);
    expect(screen.getByText('Alive')).toHaveClass('ui-badge--alive');
    expect(screen.getByText('●')).toHaveAttribute('aria-hidden', 'true');
  });

  it.each([
    ['dead', '✕'],
    ['unknown', '?'],
  ] as const)('uses a different icon for %s', (status, icon) => {
    render(<Badge status={status}>{status}</Badge>);
    expect(screen.getByText(icon)).toHaveAttribute('aria-hidden', 'true');
  });

  it('renders a neutral badge without icon when there is no status', () => {
    render(<Badge>Human</Badge>);
    expect(screen.getByText('Human')).toHaveClass('ui-badge--neutral');
    expect(screen.queryByText(/[●✕?]/)).not.toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <p>
        <Badge status="alive">Vivo</Badge>
        <Badge status="dead">Muerto</Badge>
        <Badge status="unknown">Desconocido</Badge>
        <Badge>Humano</Badge>
      </p>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
