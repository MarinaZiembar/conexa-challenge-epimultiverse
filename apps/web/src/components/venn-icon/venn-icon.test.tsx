import { render } from '../../../test/render';
import { VennIcon } from './venn-icon';

describe('VennIcon', () => {
  it('is decorative', () => {
    const { container } = render(<VennIcon />);
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
  });
});
