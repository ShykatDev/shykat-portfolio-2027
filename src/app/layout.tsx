import '@fontsource-variable/inter/wght.css';
import '@fontsource-variable/lexend/wght.css';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { site } from '@/content/site';
import './globals.css';
import '@/components/desktop/desktop.css';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.title,
  description: site.description,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: '/',
    title: site.title,
    description: site.description,
    siteName: 'Shykat Raha',
    images: [{ url: '/img/share.jpg', width: 1200, height: 630, alt: site.title }],
  },
  twitter: { card: 'summary_large_image' },
};
export const viewport: Viewport = { themeColor: '#040809', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <noscript>
          <style>{'.phone{display:block!important}'}</style>
        </noscript>
        {children}
      </body>
    </html>
  );
}
