import { render, screen } from '@testing-library/react';
import { Spinner } from './spinner';

describe('Spinner', () => {
  it('announces a default loading message', () => {
    render(<Spinner />);
    expect(screen.getByRole('status')).toHaveTextContent('Cargando');
  });

  it('announces a custom message', () => {
    render(<Spinner label="Buscando personajes" />);
    expect(screen.getByRole('status')).toHaveTextContent('Buscando personajes');
  });
});
