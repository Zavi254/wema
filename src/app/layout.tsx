import type { Metadata } from 'next';
import { Nunito_Sans, Geist_Mono } from 'next/font/google';
import './globals.css';
import { cn } from '@/lib/utils';
import { Providers } from './providers';

const nunitoSans = Nunito_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://www.wema.health'),
  title: {
    default: 'Wema',
    template: '%s · Wema',
  },
  description:
    'The only platform combining fertility and pregnancy health tracking with a real peer support community — for women navigating this journey without nearby family or community to lean on.',
  openGraph: {
    title: 'Wema',
    description: 'Real peer support when you need it most.',
    url: 'https://www.wema.health',
    siteName: 'Wema',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Wema',
    description: 'Real peer support when you need it most.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn(
        'h-full',
        'antialiased',
        nunitoSans.variable,
        geistMono.variable,
        'font-sans',
      )}
    >
      <body className="min-h-full flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
