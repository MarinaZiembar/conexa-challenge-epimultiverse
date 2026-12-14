import { randomUUID } from 'node:crypto';
import { createSerwistRoute } from '@serwist/turbopack';
import { routing } from '@/i18n/routing';

const revision = process.env.VERCEL_GIT_COMMIT_SHA ?? randomUUID();

const pages = routing.locales.flatMap((locale) => [
  `/${locale}`,
  `/${locale}/compare`,
  `/${locale}/~offline`,
  `/${locale}/manifest.webmanifest`,
]);

export const { dynamic, dynamicParams, revalidate, generateStaticParams, GET } = createSerwistRoute(
  {
    swSrc: 'src/sw.ts',
    useNativeEsbuild: true,
    additionalPrecacheEntries: [...pages, '/models/portal-gun.glb'].map((url) => ({
      url,
      revision,
    })),
  },
);
