import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/unbounded';
import { QueryProvider } from '@/shared/providers/query-provider';
import './globals.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
const description =
  'Compará en qué episodios coinciden dos personajes del multiverso de Rick and Morty.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Epimultiverse', template: '%s · Epimultiverse' },
  description,
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '32x32' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    title: 'Epimultiverse',
    description,
    type: 'website',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Epimultiverse' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Epimultiverse',
    description,
    images: ['/og-image.jpg'],
  },
};

export const viewport: Viewport = {
  themeColor: '#333333',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
