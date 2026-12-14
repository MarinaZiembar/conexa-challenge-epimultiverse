import { makeApiEpisode } from '../../../test/msw/fixtures';
import { toEpisode, toEpisodeList } from './episodes.adapter';

describe('episodes adapter', () => {
  it('maps the API episode to the domain model', () => {
    expect(toEpisode(makeApiEpisode(1))).toEqual({
      id: 1,
      name: 'Episode 1',
      code: 'S01E01',
      airDate: 'December 2, 2013',
    });
  });

  it('normalizes a single object into a list', () => {
    expect(toEpisodeList(makeApiEpisode(5)).map((episode) => episode.id)).toEqual([5]);
  });

  it('keeps arrays and sorts them by id', () => {
    const list = toEpisodeList([makeApiEpisode(9), makeApiEpisode(2)]);
    expect(list.map((episode) => episode.id)).toEqual([2, 9]);
  });
});
