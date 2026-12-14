import { render, screen } from '@testing-library/react';
import { axe } from '../../test/axe';
import { Card } from './card';

describe('Card', () => {
  it('renders its content inside a div by default', () => {
    render(<Card>Contenido</Card>);
    const card = screen.getByText('Contenido');
    expect(card.tagName).toBe('DIV');
    expect(card).toHaveClass('ui-card', 'ui-card--ink');
  });

  it('can render as an article with an accessible name', () => {
    render(
      <Card as="article" tone="acid" aria-label="Episodios en común">
        Lista
      </Card>,
    );
    expect(screen.getByRole('article', { name: 'Episodios en común' })).toHaveClass(
      'ui-card--acid',
    );
  });

  it('forwards extra props and classes', () => {
    render(
      <Card tone="glass" className="extra" data-testid="card">
        Glass
      </Card>,
    );
    expect(screen.getByTestId('card')).toHaveClass('ui-card--glass', 'extra');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <Card as="article" tone="acid">
        <h2>Rick</h2>
      </Card>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
