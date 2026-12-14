import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from '../../../test/axe';
import { render } from '../../../test/render';
import { CharacterGrid } from './character-grid';
import type { Character } from '@/features/characters';

const makeCharacter = (id: number): Character => ({
  id,
  name: `Character ${id}`,
  status: 'alive',
  species: 'Human',
  image: `https://rickandmortyapi.com/api/character/avatar/${id}.jpeg`,
  origin: 'Earth (C-137)',
  episodeIds: [1],
});

const characters = [1, 2, 3, 4].map(makeCharacter);

const setupGrid = (props: Partial<Parameters<typeof CharacterGrid>[0]> = {}) => {
  const onSelect = jest.fn();
  render(
    <CharacterGrid characters={characters} label="Personaje #1" onSelect={onSelect} {...props} />,
  );
  return onSelect;
};

const radio = (id: number) => screen.getByRole('radio', { name: new RegExp(`Character ${id},`) });

describe('CharacterGrid', () => {
  it('is a labelled radio group with one radio per character', () => {
    setupGrid();
    expect(screen.getByRole('radiogroup', { name: 'Personaje #1' })).toBeInTheDocument();
    expect(screen.getAllByRole('radio')).toHaveLength(4);
  });

  it('keeps only one card in the tab order (the first by default)', () => {
    setupGrid();
    expect(radio(1)).toHaveAttribute('tabindex', '0');
    expect(radio(2)).toHaveAttribute('tabindex', '-1');
  });

  it('puts the selected card in the tab order', () => {
    setupGrid({ selectedId: 3 });
    expect(radio(3)).toBeChecked();
    expect(radio(3)).toHaveAttribute('tabindex', '0');
    expect(radio(1)).toHaveAttribute('tabindex', '-1');
  });

  it('moves the focus with the arrow keys, Home and End', async () => {
    setupGrid();
    radio(1).focus();

    await userEvent.keyboard('{ArrowRight}');
    expect(radio(2)).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(radio(3)).toHaveFocus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(radio(2)).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(radio(4)).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(radio(4)).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(radio(1)).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    expect(radio(1)).toHaveFocus();
  });

  it('selects the focused card with Space', async () => {
    const onSelect = setupGrid();
    radio(2).focus();
    await userEvent.keyboard(' ');
    expect(onSelect).toHaveBeenCalledWith(characters[1]);
  });

  it('marks the character chosen in the other slot as disabled', () => {
    setupGrid({ disabledId: 2, disabledReason: 'Personaje #2' });
    expect(
      screen.getByRole('radio', { name: 'Character 2, Earth (C-137), Vivo, Humano, Personaje #2' }),
    ).toHaveAttribute('aria-disabled', 'true');
  });

  it('has no accessibility violations', async () => {
    const { container } = render(
      <CharacterGrid
        characters={characters}
        label="Personaje #1"
        selectedId={1}
        disabledId={2}
        disabledReason="Ya seleccionado como #2"
        onSelect={jest.fn()}
      />,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
