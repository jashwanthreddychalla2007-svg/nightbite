import React from 'react';
import type { Metadata } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { StoreProvider } from '@/components/StoreContext';
import { Shell } from '@/components/Shell';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-jakarta', display: 'swap' });

export const metadata: Metadata = {
  title: 'NIGHTBITE — Every Craving. One Place.',
  description:
    'Premium campus snacks, beverages, and freshly prepared canteen meals delivered to approved hostel handover points.',
  manifest: '/manifest.webmanifest',
  openGraph: {
    title: 'NIGHTBITE — Every Craving. One Place.',
    description: 'Campus food, snacks, and convenience marketplace (LPU BH13 Pilot Configuration).',
    type: 'website',
  },
};

const ZERO_FLASH_THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('nb_theme')||'midnight';var r=t==='system'?(window.matchMedia('(prefers-color-scheme: light)').matches?'modern':'midnight'):t;document.documentElement.setAttribute('data-theme',r);}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" data-theme="midnight" className={`${inter.variable} ${jakarta.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: ZERO_FLASH_THEME_SCRIPT }} />
      </head>
      <body>
        <StoreProvider>
          <Shell>{children}</Shell>
        </StoreProvider>
      </body>
    </html>
  );
}
