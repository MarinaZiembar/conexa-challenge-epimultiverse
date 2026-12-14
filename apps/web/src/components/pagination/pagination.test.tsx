import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from '../../../test/axe';
import { render } from '../../../test/render';
import { Pagination } from './pagination';

const setup = (page: number, totalPages = 42, isFetching = false) => {
  const onPageChange = jest.fn();
  render(
    <Pagination
      page={page}
      totalPages={totalPages}
      label="Paginación de personajes"
      isFetching={isFetching}
      onPageChange={onPageChange}
    />,
  );
  return onPageChange;
};

describe('Pagination', () => {
  it('is a labelled navigation that announces the current page', () => {
    setup(3);
    expect(
      screen.getByRole('navigation', { name: 'Paginación de personajes' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Página 3 de 42')).toHaveAttribute('aria-live', 'polite');
  });

  it('disables "previous" on the first page', () => {
    setup(1);
    expect(screen.getByRole('button', { name: 'Página anterior' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Página siguiente' })).toBeEnabled();
  });

  it('disables "next" on the last page', () => {
    setup(42);
    expect(screen.getByRole('button', { name: 'Página siguiente' })).toBeDisabled();
  });

  it('asks for the previous and next pages', async () => {
    const onPageChange = setup(5);
    await userEvent.click(screen.getByRole('button', { name: 'Página anterior' }));
    await userEvent.click(screen.getByRole('button', { name: 'Página siguiente' }));
    expect(onPageChange.mock.calls).toEqual([[4], [6]]);
  });

  it('is not busy by default', () => {
    render(<Pagination page={1} totalPages={2} label="Paginación" onPageChange={jest.fn()} />);
    expect(screen.getByRole('navigation')).toHaveAttribute('aria-busy', 'false');
  });

  it('marks the navigation as busy while fetching', () => {
    setup(2, 42, true);
    expect(screen.getByRole('navigation')).toHaveAttribute('aria-busy', 'true');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <Pagination page={2} totalPages={3} label="Paginación" onPageChange={jest.fn()} />,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
