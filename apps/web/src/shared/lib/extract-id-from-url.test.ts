import { extractIdFromUrl } from './extract-id-from-url';

describe('extractIdFromUrl', () => {
  it('returns the last numeric segment of an API url', () => {
    expect(extractIdFromUrl('https://rickandmortyapi.com/api/episode/28')).toBe(28);
  });

  it('ignores a trailing slash', () => {
    expect(extractIdFromUrl('https://rickandmortyapi.com/api/episode/7/')).toBe(7);
  });

  it.each(['https://rickandmortyapi.com/api/episode/', 'https://example.com/abc', ''])(
    'returns NaN when there is no valid id in "%s"',
    (url) => {
      expect(extractIdFromUrl(url)).toBeNaN();
    },
  );
});
