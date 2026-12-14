import { screen } from '@testing-library/react';
import { axe } from '../../../test/axe';
import { render } from '../../../test/render';
import { SkipLink } from './skip-link';

describe('SkipLink', () => {
  it('points to the main content', () => {
    render(<SkipLink />);
    expect(screen.getByRole('link', { name: 'Saltar al contenido' })).toHaveAttribute(
      'href',
      '#main',
    );
  });

  it('is translated', () => {
    render(<SkipLink />, { locale: 'en' });
    expect(screen.getByRole('link', { name: 'Skip to content' })).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<SkipLink />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
