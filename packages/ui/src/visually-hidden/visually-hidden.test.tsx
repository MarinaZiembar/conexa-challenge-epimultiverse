import { render, screen } from '@testing-library/react';
import { axe } from '../../test/axe';
import { VisuallyHidden } from './visually-hidden';

describe('VisuallyHidden', () => {
  it('keeps the text available to assistive technologies', () => {
    render(
      <button type="button">
        <span aria-hidden="true">✎</span>
        <VisuallyHidden>Cambiar personaje #1</VisuallyHidden>
      </button>,
    );
    expect(screen.getByRole('button', { name: 'Cambiar personaje #1' })).toBeInTheDocument();
  });

  it('applies the visually hidden class', () => {
    render(<VisuallyHidden className="extra">Oculto</VisuallyHidden>);
    expect(screen.getByText('Oculto')).toHaveClass('ui-visually-hidden', 'extra');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <button type="button">
        ✕<VisuallyHidden>Cerrar</VisuallyHidden>
      </button>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
