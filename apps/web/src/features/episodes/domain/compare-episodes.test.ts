import { compareEpisodes, unionIds } from './compare-episodes';

describe('compareEpisodes', () => {
  it('splits the episodes into only A, shared and only B', () => {
    expect(compareEpisodes([1, 2, 3], [3, 4])).toEqual({ onlyA: [1, 2], shared: [3], onlyB: [4] });
  });

  it('has no shared episodes when the lists do not intersect', () => {
    expect(compareEpisodes([1, 2], [3, 4])).toEqual({ onlyA: [1, 2], shared: [], onlyB: [3, 4] });
  });

  it('shares every episode when both lists are equal', () => {
    expect(compareEpisodes([1, 2], [2, 1])).toEqual({ onlyA: [], shared: [1, 2], onlyB: [] });
  });

  it('shares every episode for the same character', () => {
    const episodes = [5, 8, 13];
    expect(compareEpisodes(episodes, episodes)).toEqual({ onlyA: [], shared: episodes, onlyB: [] });
  });

  it('handles empty lists', () => {
    expect(compareEpisodes([], [])).toEqual({ onlyA: [], shared: [], onlyB: [] });
    expect(compareEpisodes([1], [])).toEqual({ onlyA: [1], shared: [], onlyB: [] });
    expect(compareEpisodes([], [2])).toEqual({ onlyA: [], shared: [], onlyB: [2] });
  });

  it('ignores duplicated episodes', () => {
    expect(compareEpisodes([1, 1, 2], [2, 2, 3])).toEqual({ onlyA: [1], shared: [2], onlyB: [3] });
  });

  it('sorts every list by episode number', () => {
    expect(compareEpisodes([30, 2, 11, 7], [11, 40, 7, 3])).toEqual({
      onlyA: [2, 30],
      shared: [7, 11],
      onlyB: [3, 40],
    });
  });

  it('does not modify the received lists', () => {
    const episodesA = [3, 1];
    const episodesB = [2, 1];
    compareEpisodes(episodesA, episodesB);
    expect(episodesA).toEqual([3, 1]);
    expect(episodesB).toEqual([2, 1]);
  });
});

describe('unionIds', () => {
  it('joins both lists without duplicates and sorted', () => {
    expect(unionIds([3, 1, 2], [2, 5, 1])).toEqual([1, 2, 3, 5]);
  });

  it('returns an empty list when both are empty', () => {
    expect(unionIds([], [])).toEqual([]);
  });
});
