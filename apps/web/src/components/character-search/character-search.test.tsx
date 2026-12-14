import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { axe } from '../../../test/axe';
import { render } from '../../../test/render';
import { CharacterSearch } from './character-search';
import type { CharacterStatus } from '@/features/characters';

function Controlled() {
  const [name, setName] = useState('');
  const [status, setStatus] = useState<CharacterStatus | undefined>();

  return (
    <CharacterSearch
      name={name}
      status={status}
      onNameChange={setName}
      onStatusChange={setStatus}
    />
  );
}

describe('CharacterSearch', () => {
  it('is a labelled search field', async () => {
    const { container } = render(<Controlled />);
    const input = screen.getByRole('searchbox', { name: 'Buscar por nombre' });
    expect(input).toHaveAttribute('placeholder', 'Buscar por nombre…');

    await userEvent.type(input, 'Rick');
    expect(input).toHaveValue('Rick');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('clears the text with Escape without letting the key reach the dialog', async () => {
    const escapes: string[] = [];
    const listen = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        escapes.push('Escape');
      }
    };
    document.addEventListener('keydown', listen);
    render(<Controlled />);
    const input = screen.getByRole('searchbox');

    await userEvent.type(input, 'Rick{Escape}');
    expect(input).toHaveValue('');
    expect(escapes).toEqual([]);

    await userEvent.keyboard('{Escape}');
    expect(escapes).toEqual(['Escape']);
    document.removeEventListener('keydown', listen);
  });

  it('filters by one status at a time', async () => {
    render(<Controlled />);
    const group = screen.getByRole('group', { name: 'Filtrar por estado' });
    expect(group).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Todos' })).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(screen.getByRole('button', { name: 'Muerto' }));
    expect(screen.getByRole('button', { name: 'Muerto' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Todos' })).toHaveAttribute('aria-pressed', 'false');
  });

  it('is translated', () => {
    render(<Controlled />, { locale: 'en' });
    expect(screen.getByRole('searchbox', { name: 'Search by name' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Filter by status' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Alive' })).toBeInTheDocument();
  });

  it('offers a clear button while there is text', async () => {
    render(<Controlled />);
    expect(screen.queryByRole('button', { name: 'Borrar el texto' })).not.toBeInTheDocument();

    await userEvent.type(screen.getByRole('searchbox'), 'Rick');
    await userEvent.click(screen.getByRole('button', { name: 'Borrar el texto' }));

    expect(screen.getByRole('searchbox')).toHaveValue('');
    expect(screen.queryByRole('button', { name: 'Borrar el texto' })).not.toBeInTheDocument();
  });
});
