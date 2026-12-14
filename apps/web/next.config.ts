import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@epimultiverse/ui'],
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'rickandmortyapi.com' }],
  },
};

export default withNextIntl(nextConfig);
