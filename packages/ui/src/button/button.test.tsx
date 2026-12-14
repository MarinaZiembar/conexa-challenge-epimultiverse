import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from '../../test/axe';
import { Button } from './button';

describe('Button', () => {
  it('renders a button that does not submit forms by default', () => {
    render(<Button>Comenzar</Button>);
    expect(screen.getByRole('button', { name: 'Comenzar' })).toHaveAttribute('type', 'button');
  });

  it('calls onClick when clicked', async () => {
    const onClick = jest.fn();
    render(<Button onClick={onClick}>Comenzar</Button>);
    await userEvent.click(screen.getByRole('button', { name: 'Comenzar' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('does not call onClick when disabled', async () => {
    const onClick = jest.fn();
    render(
      <Button onClick={onClick} disabled>
        Comenzar
      </Button>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Comenzar' }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('applies the variant and size classes', () => {
    render(
      <Button variant="ghost" size="sm" className="extra">
        Editar
      </Button>,
    );
    expect(screen.getByRole('button', { name: 'Editar' })).toHaveClass(
      'ui-button--ghost',
      'ui-button--sm',
      'extra',
    );
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <>
        <Button>Comenzar</Button>
        <Button variant="secondary" disabled>
          Elegir
        </Button>
        <Button variant="ghost" size="sm" aria-label="Cerrar">
          ✕
        </Button>
      </>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
