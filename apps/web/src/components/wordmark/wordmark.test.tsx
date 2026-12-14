import { screen } from '@testing-library/react';
import { axe } from '../../../test/axe';
import { render } from '../../../test/render';
import { Wordmark } from './wordmark';

describe('Wordmark', () => {
  it('renders the brand name as the main heading', () => {
    render(<Wordmark />);
    expect(screen.getByRole('heading', { level: 1, name: 'Epimultiverse' })).toBeInTheDocument();
  });

  it('can render as a paragraph when it is not the page title', () => {
    render(<Wordmark as="p" />);
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
    expect(screen.getByText('Epimultiverse').tagName).toBe('P');
  });

  it('keeps extra class names', () => {
    render(<Wordmark className="custom" />);
    expect(screen.getByText('Epimultiverse')).toHaveClass('wordmark', 'custom');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<Wordmark />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
