import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from '../../../test/axe';
import { render } from '../../../test/render';
import { LanguageSwitch } from './language-switch';

const mockReplace = jest.fn();

jest.mock('@/i18n/navigation', () => ({
  usePathname: () => '/compare',
  useRouter: () => ({ replace: mockReplace }),
}));

beforeEach(() => mockReplace.mockClear());

describe('LanguageSwitch', () => {
  it('is a labelled group with one pressed option per language', () => {
    render(<LanguageSwitch />);
    expect(screen.getByRole('group', { name: 'Idioma' })).toBeInTheDocument();

    const spanish = screen.getByRole('button', { name: 'ES Español' });
    const english = screen.getByRole('button', { name: 'EN English' });
    expect(spanish).toHaveAttribute('aria-pressed', 'true');
    expect(spanish).toHaveAttribute('lang', 'es');
    expect(spanish).toHaveTextContent(/^ES/);
    expect(english).toHaveAttribute('aria-pressed', 'false');
    expect(english).toHaveAttribute('lang', 'en');
  });

  it('switches to English keeping the current page', async () => {
    render(<LanguageSwitch />);
    await userEvent.click(screen.getByRole('button', { name: 'EN English' }));
    expect(mockReplace).toHaveBeenCalledWith('/compare', { locale: 'en', scroll: false });
  });

  it('does nothing when choosing the current language', async () => {
    render(<LanguageSwitch />, { locale: 'en' });
    expect(screen.getByRole('group', { name: 'Language' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'EN English' }));
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<LanguageSwitch />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
