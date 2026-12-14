import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { axe } from '../../../test/axe';
import { render } from '../../../test/render';
import { StatusFilter } from './status-filter';
import type { CharacterStatus } from '@/features/characters';

function Controlled() {
  const [status, setStatus] = useState<CharacterStatus | undefined>();

  return (
    <>
      <StatusFilter status={status} onChange={setStatus} />
      <button type="button">Afuera</button>
    </>
  );
}

const trigger = () => screen.getByRole('button', { name: /^Filtrar por estado/ });
const popover = () => screen.queryByRole('group', { name: 'Filtrar por estado' });

describe('StatusFilter', () => {
  it('is a round button that opens and closes the options', async () => {
    render(<Controlled />);
    expect(trigger()).toHaveAttribute('aria-expanded', 'false');
    expect(popover()).not.toBeInTheDocument();

    await userEvent.click(trigger());
    expect(trigger()).toHaveAttribute('aria-expanded', 'true');
    expect(popover()).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Todos' })).toHaveFocus();

    await userEvent.click(trigger());
    expect(popover()).not.toBeInTheDocument();
  });

  it('closes when clicking outside', async () => {
    render(<Controlled />);
    await userEvent.click(trigger());

    await userEvent.click(screen.getByRole('button', { name: 'Afuera' }));

    expect(popover()).not.toBeInTheDocument();
  });

  it('closes with Escape without letting the key reach the dialog', async () => {
    const escapes: string[] = [];
    const listen = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        escapes.push('Escape');
      }
    };
    document.addEventListener('keydown', listen);
    render(<Controlled />);
    await userEvent.click(trigger());

    await userEvent.keyboard('{Escape}');

    expect(popover()).not.toBeInTheDocument();
    expect(trigger()).toHaveFocus();
    expect(escapes).toEqual([]);
    document.removeEventListener('keydown', listen);
  });

  it('closes when the focus leaves it', async () => {
    render(<Controlled />);
    await userEvent.click(trigger());

    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();

    expect(screen.getByRole('button', { name: 'Afuera' })).toHaveFocus();
    expect(popover()).not.toBeInTheDocument();
  });

  it('chooses a status, closes and shows it in the button', async () => {
    const { container } = render(<Controlled />);
    await userEvent.click(trigger());
    expect(await axe(container)).toHaveNoViolations();

    await userEvent.click(screen.getByRole('button', { name: 'Desconocido' }));

    expect(popover()).not.toBeInTheDocument();
    expect(trigger()).toHaveAccessibleName('Filtrar por estado: Desconocido');
    expect(trigger()).toHaveFocus();
    expect(trigger()).toHaveAttribute('data-active', 'true');

    await userEvent.click(trigger());
    expect(screen.getByRole('button', { name: 'Desconocido' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('is translated', async () => {
    render(<Controlled />, { locale: 'en' });
    await userEvent.click(screen.getByRole('button', { name: 'Filter by status' }));
    expect(screen.getByRole('group', { name: 'Filter by status' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Alive' })).toBeInTheDocument();
  });
});
