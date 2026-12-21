import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import localFont from 'next/font/local';
import { profile } from '@/data/profile';
import './globals.css';

const serif = localFont({
  src: '../public/fonts/bodoni.woff2', weight: '400 800',
  variable: '--font-display', display: 'swap', adjustFontFallback: 'Times New Roman',
});
const inter = localFont({
  src: '../public/fonts/inter.woff2', weight: '100 900', variable: '--font-inter', display: 'swap',
});
const site = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL : 'https://sayed-aqib-portfolio.vercel.app');
const title = 'Sayed Aqib — AI Engineer, Mentor & Developer';
const description = 'AI engineering and data science in Calicut, Kerala. Explore Sayed Aqib’s machine learning projects, mentoring and freelance software work.';

export const metadata: Metadata = {
  metadataBase: new URL(site), title, description,
  authors: [{ name: profile.name }],
  icons: { icon: '/seal.svg' },
  openGraph: { type: 'website', title, description, siteName: profile.name,
    images: [{ url: '/portrait.jpg', alt: 'Sayed Aqib', width: 800, height: 800 }] },
  twitter: { card: 'summary', title, description, images: ['/portrait.jpg'] },
};

export const viewport: Viewport = { themeColor: '#0a0a0b', viewportFit: 'cover' };

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en" className={serif.variable + ' ' + inter.variable}>
    <body>
      <a className="skip" href="#main">Skip to content</a>
      {children}
      <div className="surface-grain" aria-hidden="true" />
    </body>
  </html>;
}
