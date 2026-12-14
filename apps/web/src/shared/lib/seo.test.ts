import robots from '../../app/robots';
import { localizedPaths, NO_INDEX, sharingMetadata, siteUrl } from './seo';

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

  it('asks every search engine not to crawl the site', () => {
    expect(robots()).toEqual({ rules: { userAgent: '*', disallow: '/' } });
  });

  it('marks every page as noindex and nofollow', () => {
    expect(NO_INDEX).toMatchObject({ index: false, follow: false });
    expect(NO_INDEX.googleBot).toMatchObject({ index: false, follow: false });
  });
});
