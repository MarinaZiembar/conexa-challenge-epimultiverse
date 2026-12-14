import { makeApiCharacter } from '../../../test/msw/fixtures';
import { toCharacter } from './characters.adapter';

describe('toCharacter', () => {
  it('maps the API character to the domain model', () => {
    expect(toCharacter(makeApiCharacter(1, [1, 2, 10]))).toEqual({
      id: 1,
      name: 'Character 1',
      status: 'alive',
      species: 'Human',
      image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
      episodeIds: [1, 2, 10],
    });
  });

  it.each([
    ['Dead', 'dead'],
    ['unknown', 'unknown'],
  ] as const)('normalizes the "%s" status', (status, expected) => {
    expect(toCharacter({ ...makeApiCharacter(2), status }).status).toBe(expected);
  });

  it('drops episode urls without a valid id', () => {
    const api = {
      ...makeApiCharacter(3),
      episode: ['https://rickandmortyapi.com/api/episode/4', 'bad'],
    };
    expect(toCharacter(api).episodeIds).toEqual([4]);
  });
});
