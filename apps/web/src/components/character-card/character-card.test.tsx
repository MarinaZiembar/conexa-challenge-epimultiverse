import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from '../../../test/axe';
import { render } from '../../../test/render';
import { CharacterCard } from './character-card';
import type { Character } from '@/features/characters';

const character: Character = {
  id: 1,
  name: 'Character 1',
  status: 'alive',
  species: 'Human',
  image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
  origin: 'Earth (C-137)',
  episodeIds: [1],
};

describe('CharacterCard', () => {
  it('is a radio with name, status and species in its accessible name', () => {
    render(<CharacterCard character={character} onSelect={jest.fn()} />);
    const card = screen.getByRole('radio', { name: 'Character 1, Earth (C-137), Vivo, Humano' });
    expect(card).not.toBeChecked();
    expect(screen.getByText('Vivo')).toBeInTheDocument();
    expect(screen.queryByText('Humano')).not.toBeInTheDocument();
  });

  it('shows the origin universe under the name', () => {
    render(<CharacterCard character={character} onSelect={jest.fn()} />);
    expect(screen.getByText('Earth (C-137)')).toBeInTheDocument();
  });

  it('translates an unknown origin', () => {
    render(<CharacterCard character={{ ...character, origin: 'unknown' }} onSelect={jest.fn()} />);
    expect(screen.getByText('Origen desconocido')).toBeInTheDocument();
    expect(
      screen.getByRole('radio', { name: 'Character 1, Origen desconocido, Vivo, Humano' }),
    ).toBeInTheDocument();
  });

  it('shows the character image as decorative', () => {
    render(<CharacterCard character={character} onSelect={jest.fn()} />);
    expect(screen.getByRole('presentation', { hidden: true })).toHaveAttribute('alt', '');
  });

  it('selects the character on click', async () => {
    const onSelect = jest.fn();
    render(<CharacterCard character={character} onSelect={onSelect} />);
    await userEvent.click(screen.getByRole('radio'));
    expect(onSelect).toHaveBeenCalledWith(character);
  });

  it('selects the character with the keyboard', async () => {
    const onSelect = jest.fn();
    render(<CharacterCard character={character} onSelect={onSelect} />);
    screen.getByRole('radio').focus();
    await userEvent.keyboard('{Enter}');
    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('marks the selected character as checked', () => {
    render(<CharacterCard character={character} checked onSelect={jest.fn()} />);
    expect(screen.getByRole('radio')).toBeChecked();
  });

  it('does not select a disabled character and explains why', async () => {
    const onSelect = jest.fn();
    render(
      <CharacterCard
        character={character}
        disabled
        disabledReason="Personaje #1"
        onSelect={onSelect}
      />,
    );
    const card = screen.getByRole('radio', {
      name: 'Character 1, Earth (C-137), Vivo, Humano, Personaje #1',
    });
    expect(card).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(card);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('translates status and species to English', () => {
    render(<CharacterCard character={character} onSelect={jest.fn()} />, { locale: 'en' });
    expect(
      screen.getByRole('radio', { name: 'Character 1, Earth (C-137), Alive, Human' }),
    ).toBeInTheDocument();
  });

  it('keeps uncommon species as they come from the API', () => {
    render(
      <CharacterCard character={{ ...character, species: 'Gromflomite' }} onSelect={jest.fn()} />,
    );
    expect(
      screen.getByRole('radio', { name: 'Character 1, Earth (C-137), Vivo, Gromflomite' }),
    ).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <div role="radiogroup" aria-label="Personajes">
        <CharacterCard character={character} checked onSelect={jest.fn()} />
        <CharacterCard
          character={{ ...character, id: 2 }}
          disabled
          disabledReason="Ya seleccionado como #1"
          onSelect={jest.fn()}
        />
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it('marks the current character with a visible label that is part of its name', () => {
    render(
      <CharacterCard character={character} checked checkedLabel="Actual" onSelect={jest.fn()} />,
    );
    expect(
      screen.getByRole('radio', { name: 'Character 1, Earth (C-137), Vivo, Humano, Actual' }),
    ).toBeChecked();
    expect(screen.getByText('Actual')).toBeInTheDocument();
  });
});
