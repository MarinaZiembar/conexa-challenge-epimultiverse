import localFont from 'next/font/local';

export const unbounded = localFont({
  src: './unbounded-latin.woff2',
  weight: '200 900',
  style: 'normal',
  display: 'swap',
  variable: '--font-unbounded',
  fallback: ['system-ui', 'sans-serif'],
  adjustFontFallback: 'Arial',
});
