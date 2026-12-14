import { screen } from '@testing-library/react';
import { axe } from '../../../test/axe';
import { render } from '../../../test/render';
import { OfflineNotice } from './offline-notice';

describe('OfflineNotice', () => {
  it('explains that the content is not available offline yet', () => {
    render(<OfflineNotice />);
    expect(screen.getByRole('status')).toHaveTextContent(
      'Esta página todavía no está disponible sin conexión',
    );
    expect(screen.getByText('Se va a cargar sola cuando vuelva la conexión.')).toBeInTheDocument();
  });

  it('is translated and has no accessibility violations', async () => {
    const { container } = render(<OfflineNotice />, { locale: 'en' });
    expect(
      screen.getByRole('heading', { name: "This page isn't available offline yet" }),
    ).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
