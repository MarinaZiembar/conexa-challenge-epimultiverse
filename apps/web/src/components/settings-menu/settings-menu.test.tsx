import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from '../../../test/axe';
import { render } from '../../../test/render';
import { SettingsMenu } from './settings-menu';

jest.mock('@/i18n/navigation', () => ({
  usePathname: () => '/compare',
  useRouter: () => ({ replace: jest.fn() }),
}));

jest.mock('@/shared/providers/preferences-provider', () => ({
  usePreferences: () => ({ reducedMotion: false, setReducedMotion: jest.fn() }),
}));

const trigger = () => screen.getByRole('button', { name: 'Configuración' });

describe('SettingsMenu', () => {
  it('is an icon button that opens the motion and language preferences', async () => {
    render(<SettingsMenu />);
    expect(screen.queryByRole('group', { name: 'Preferencias' })).not.toBeInTheDocument();

    await userEvent.click(trigger());

    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('group', { name: 'Preferencias' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reducir movimiento' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Idioma' })).toBeInTheDocument();
  });

  it('closes when clicking the button again', async () => {
    render(<SettingsMenu />);
    await userEvent.click(trigger());
    await userEvent.click(trigger());
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes with Escape and gives the focus back to the button', async () => {
    render(<SettingsMenu />);
    await userEvent.click(trigger());
    await userEvent.click(screen.getByRole('button', { name: 'Reducir movimiento' }));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('group', { name: 'Preferencias' })).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
  });

  it('closes when clicking outside or moving the focus away', async () => {
    render(
      <>
        <SettingsMenu />
        <button type="button">Afuera</button>
      </>,
    );
    await userEvent.click(trigger());
    await userEvent.click(screen.getByRole('button', { name: 'Afuera' }));
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(trigger());
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
  });

  it('is translated and has no accessibility violations when open', async () => {
    const { container } = render(<SettingsMenu />, { locale: 'en' });
    await userEvent.click(screen.getByRole('button', { name: 'Settings' }));
    expect(await axe(container)).toHaveNoViolations();
  });
});
