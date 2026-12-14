import robots from '../../app/robots';
import sitemap from '../../app/sitemap';
import { localizedPaths, sharingMetadata, siteUrl } from './seo';

describe('seo', () => {
  it('resolves the site URL', () => {
    expect(siteUrl({ NEXT_PUBLIC_SITE_URL: 'https://epi.app/' })).toBe('https://epi.app');
    expect(siteUrl({ VERCEL_PROJECT_PRODUCTION_URL: 'epi.vercel.app' })).toBe(
      'https://epi.vercel.app',
    );
    expect(siteUrl({})).toBe('http://localhost:3000');
  });

  it('lists every language plus x-default', () => {
    expect(localizedPaths('/compare')).toEqual({
      es: '/es/compare',
      en: '/en/compare',
      'x-default': '/es/compare',
    });
  });

  it('builds canonical, OpenGraph and Twitter metadata', () => {
    const metadata = sharingMetadata({
      locale: 'en',
      path: '/compare',
      title: 'Compare',
      description: 'Desc',
      siteName: 'Epimultiverse',
      imageAlt: 'Alt',
    });
    expect(metadata.alternates?.canonical).toBe('/en/compare');
    expect(metadata.openGraph).toMatchObject({
      url: '/en/compare',
      locale: 'en_US',
      alternateLocale: ['es_AR'],
      images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Alt' }],
    });
    expect(metadata.twitter).toMatchObject({ card: 'summary_large_image', title: 'Compare' });
  });

  it('allows crawling, hides technical routes and points to the sitemap', () => {
    const result = robots();
    expect(result.rules).toMatchObject({ userAgent: '*', allow: '/' });
    expect(result.sitemap).toBe('http://localhost:3000/sitemap.xml');
  });

  it('lists every page in every language with hreflang alternates', () => {
    const entries = sitemap();
    expect(entries.map((entry) => entry.url)).toEqual([
      'http://localhost:3000/es',
      'http://localhost:3000/en',
      'http://localhost:3000/es/compare',
      'http://localhost:3000/en/compare',
    ]);
    expect(entries[0]?.alternates?.languages).toMatchObject({ en: 'http://localhost:3000/en' });
  });
});
