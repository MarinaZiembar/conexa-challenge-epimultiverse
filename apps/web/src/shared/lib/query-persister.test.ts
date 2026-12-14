import { del, get, set } from 'idb-keyval';
import {
  CACHE_BUSTER,
  indexedDbStorage,
  makeQueryPersister,
  QUERY_CACHE_MAX_AGE,
} from './query-persister';

jest.mock('idb-keyval', () => ({
  get: jest.fn(),
  set: jest.fn(),
  del: jest.fn(),
}));

const mockedGet = jest.mocked(get);
const mockedSet = jest.mocked(set);
const mockedDel = jest.mocked(del);

beforeEach(() => jest.resetAllMocks());

describe('query persister', () => {
  it('keeps the cache for seven days and busts it with the app version', () => {
    expect(QUERY_CACHE_MAX_AGE).toBe(7 * 24 * 60 * 60 * 1000);
    expect(CACHE_BUSTER).toEqual(expect.any(String));
    expect(makeQueryPersister()).toEqual(
      expect.objectContaining({
        persistClient: expect.any(Function),
        restoreClient: expect.any(Function),
      }),
    );
  });

  it('reads, writes and removes the cache in IndexedDB', async () => {
    mockedGet.mockResolvedValue('cached');
    mockedSet.mockResolvedValue(undefined);
    mockedDel.mockResolvedValue(undefined);

    await expect(indexedDbStorage.getItem('key')).resolves.toBe('cached');
    await indexedDbStorage.setItem('key', 'value');
    await indexedDbStorage.removeItem('key');

    expect(mockedSet).toHaveBeenCalledWith('key', 'value');
    expect(mockedDel).toHaveBeenCalledWith('key');
  });

  it('returns null when nothing is stored', async () => {
    mockedGet.mockResolvedValue(undefined);
    await expect(indexedDbStorage.getItem('key')).resolves.toBeNull();
  });

  it('does not break the app when IndexedDB is not available', async () => {
    mockedGet.mockImplementation(() => {
      throw new ReferenceError('indexedDB is not defined');
    });
    mockedSet.mockRejectedValue(new Error('quota'));
    mockedDel.mockRejectedValue(new Error('blocked'));

    await expect(indexedDbStorage.getItem('key')).resolves.toBeNull();
    await expect(indexedDbStorage.setItem('key', 'value')).resolves.toBeUndefined();
    await expect(indexedDbStorage.removeItem('key')).resolves.toBeUndefined();
  });
});
