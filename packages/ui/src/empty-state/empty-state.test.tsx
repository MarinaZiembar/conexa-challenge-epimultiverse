import { render, screen } from '@testing-library/react';
import { axe } from '../../test/axe';
import { EmptyState } from './empty-state';

describe('EmptyState', () => {
  it('renders the title as a level 3 heading by default', () => {
    render(<EmptyState title="Nunca coincidieron" />);
    expect(
      screen.getByRole('heading', { level: 3, name: 'Nunca coincidieron' }),
    ).toBeInTheDocument();
  });

  it('renders description and action', () => {
    render(
      <EmptyState
        title="0 resultados"
        description="Probá con otro nombre."
        action={<button type="button">Limpiar búsqueda</button>}
        headingLevel={2}
      />,
    );
    expect(screen.getByRole('heading', { level: 2, name: '0 resultados' })).toBeInTheDocument();
    expect(screen.getByText('Probá con otro nombre.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Limpiar búsqueda' })).toBeInTheDocument();
  });

  it('hides the icon from assistive technologies', () => {
    render(<EmptyState title="Vacío" icon={<svg role="img" aria-label="Diagrama" />} />);
    expect(screen.queryByRole('img', { name: 'Diagrama' })).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Diagrama', hidden: true })).toBeInTheDocument();
  });

  it('omits optional parts when they are not provided', () => {
    render(<EmptyState title="Vacío" />);
    expect(screen.queryByRole('paragraph')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <EmptyState
        title="Sin resultados"
        description="Probá otra búsqueda"
        icon="?"
        action={<button type="button">Reintentar</button>}
      />,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
