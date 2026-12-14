import type { Metadata } from 'next';
import { Instrument_Serif, Plus_Jakarta_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import { ConciergeDrawer } from '@/components/ai/concierge-drawer';
import { Footer } from '@/components/layout/footer';
import { MobileBottomNav } from '@/components/layout/mobile-bottom-nav';
import { Navbar } from '@/components/layout/navbar';
import { Providers } from '@/components/providers';
import './globals.css';

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-serif',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'HomeFinds — Circular Craft Marketplace | Buy · Rent · Donate',
    template: '%s | HomeFinds',
  },
  description:
    'Discover thoughtfully crafted pre-loved furniture, lighting, and home essentials. Buy, rent, or donate locally with verified neighbours.',
  icons: {
    icon: '/brand/logo-mark.svg',
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${plusJakartaSans.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen flex flex-col">
        <Providers>
          <Navbar />
          <main className="flex-1 pb-20 md:pb-0">{children}</main>
          <Footer />
          <ConciergeDrawer />
          <MobileBottomNav />
        </Providers>
      </body>
    </html>
  );
}
