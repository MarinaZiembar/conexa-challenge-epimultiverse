import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from '../../../test/axe';
import { render } from '../../../test/render';
import { ErrorState } from './error-state';

describe('ErrorState', () => {
  it('announces the error and retries', async () => {
    const onRetry = jest.fn();
    render(
      <ErrorState title="No pudimos cargar" description="Revisá tu conexión" onRetry={onRetry} />,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('No pudimos cargar');
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('is translated and has no accessibility violations', async () => {
    const { container } = render(<ErrorState title="Oops" onRetry={jest.fn()} />, { locale: 'en' });
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
