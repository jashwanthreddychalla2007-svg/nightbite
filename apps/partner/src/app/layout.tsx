import React from 'react';
import './globals.css';

export const metadata = { title: 'NIGHTBITE Partner Portal', robots: 'noindex, nofollow' };

export default function PartnerLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" data-theme="midnight">
      <body className="min-h-screen bg-[var(--nb-bg)] text-[var(--nb-text)]">{children}</body>
    </html>
  );
}
