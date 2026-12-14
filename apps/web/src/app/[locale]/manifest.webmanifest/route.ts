import { hasLocale } from 'next-intl';
import { routing } from '@/i18n/routing';
import { buildManifest } from '@/shared/lib/build-manifest';

export const dynamic = 'force-static';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const manifest = await buildManifest(
    hasLocale(routing.locales, locale) ? locale : routing.defaultLocale,
  );

  return Response.json(manifest, { headers: { 'Content-Type': 'application/manifest+json' } });
}
