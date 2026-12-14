import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from '../../../test/axe';
import { render } from '../../../test/render';
import { ReloadButton } from './reload-button';
import { reloadPage } from '@/shared/lib/reload-page';

jest.mock('@/shared/lib/reload-page', () => ({ reloadPage: jest.fn() }));

describe('ReloadButton', () => {
  it('reloads the page', async () => {
    const { container } = render(<ReloadButton>Reintentar</ReloadButton>);
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));

    expect(reloadPage).toHaveBeenCalledTimes(1);
    expect(await axe(container)).toHaveNoViolations();
  });
});
