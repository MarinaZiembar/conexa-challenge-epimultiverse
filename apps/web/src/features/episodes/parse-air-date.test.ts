import { parseAirDate } from './parse-air-date';

describe('parseAirDate', () => {
  it('turns the API air date into a UTC date', () => {
    expect(parseAirDate('December 2, 2013')?.toISOString()).toBe('2013-12-02T00:00:00.000Z');
  });

  it('returns null when the date cannot be read', () => {
    expect(parseAirDate('sometime')).toBeNull();
  });
});
