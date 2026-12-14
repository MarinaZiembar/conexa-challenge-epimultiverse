import en from '../../messages/en.json';
import es from '../../messages/es.json';
import getConfig from './request';

jest.mock('next-intl/server', () => ({
  getRequestConfig: (factory: unknown) => factory,
}));

type Factory = (params: { requestLocale: Promise<string | undefined> }) => Promise<{
  locale: string;
  timeZone: string;
  messages: unknown;
}>;

const loadConfig = (requested: string | undefined) =>
  (getConfig as unknown as Factory)({ requestLocale: Promise.resolve(requested) });

describe('i18n request config', () => {
  it('loads the messages of the requested locale', async () => {
    await expect(loadConfig('en')).resolves.toEqual({
      locale: 'en',
      timeZone: 'UTC',
      messages: en,
    });
  });

  it('falls back to Spanish for unknown or missing locales', async () => {
    await expect(loadConfig('fr')).resolves.toMatchObject({ locale: 'es', messages: es });
    await expect(loadConfig(undefined)).resolves.toMatchObject({ locale: 'es' });
  });
});
