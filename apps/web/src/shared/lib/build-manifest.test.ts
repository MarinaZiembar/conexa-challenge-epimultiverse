import en from '../../../messages/en.json';
import es from '../../../messages/es.json';
import { buildManifest } from './build-manifest';

type Namespace = Record<string, string>;

jest.mock('next-intl/server', () => ({
  getTranslations: async ({ locale, namespace }: { locale: 'es' | 'en'; namespace: string }) => {
    const messages = {
      es: jest.requireActual('../../../messages/es.json'),
      en: jest.requireActual('../../../messages/en.json'),
    };
    const section = messages[locale][namespace] as Namespace;
    return (key: string) => section[key];
  },
}));

describe('buildManifest', () => {
  it('describes an installable standalone app in Spanish', async () => {
    const manifest = await buildManifest('es');

    expect(manifest).toMatchObject({
      name: 'Epimultiverse',
      short_name: es.manifest.shortName,
      description: es.metadata.description,
      lang: 'es',
      start_url: '/es',
      display: 'standalone',
      theme_color: '#333333',
      background_color: '#06080c',
    });
  });

  it('includes regular and maskable icons', async () => {
    const manifest = await buildManifest('es');
    expect(manifest.icons?.map((icon) => `${icon.sizes} ${icon.purpose}`)).toEqual([
      '192x192 any',
      '512x512 any',
      '192x192 maskable',
      '512x512 maskable',
    ]);
  });

  it('is translated to English, screenshots included', async () => {
    const manifest = await buildManifest('en');

    expect(manifest).toMatchObject({
      lang: 'en',
      start_url: '/en',
      description: en.metadata.description,
    });
    expect(manifest.screenshots).toEqual([
      expect.objectContaining({
        src: '/screenshots/en-desktop.png',
        form_factor: 'wide',
        label: en.metadata.compareTitle,
      }),
      expect.objectContaining({ src: '/screenshots/en-mobile.png', form_factor: 'narrow' }),
    ]);
  });
});
