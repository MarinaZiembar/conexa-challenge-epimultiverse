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

afterEach(() => {
  Reflect.deleteProperty(document, 'startViewTransition');
  delete document.documentElement.dataset.reducedMotion;
});

const mockViewTransitions = () => {
  const start = jest.fn((update: () => Promise<void>) => {
    void update();
  });
  Object.defineProperty(document, 'startViewTransition', { configurable: true, value: start });
  return start;
};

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

  it('wraps the language change in a View Transition when the browser supports it', async () => {
    const start = mockViewTransitions();
    render(<LanguageSwitch />);
    await userEvent.click(screen.getByRole('button', { name: 'EN English' }));
    expect(start).toHaveBeenCalledTimes(1);
    expect(mockReplace).toHaveBeenCalledWith('/compare', { locale: 'en', scroll: false });
  });

  it('changes the language without a transition when motion is reduced', async () => {
    const start = mockViewTransitions();
    document.documentElement.dataset.reducedMotion = 'true';
    render(<LanguageSwitch />);
    await userEvent.click(screen.getByRole('button', { name: 'EN English' }));
    expect(start).not.toHaveBeenCalled();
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
