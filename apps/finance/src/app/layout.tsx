import React from 'react';
import './globals.css';

export const metadata = { title: 'NIGHTBITE Finance & Settlements Portal', robots: 'noindex, nofollow' };

export default function FinanceLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" data-theme="midnight">
      <body className="min-h-screen bg-[var(--nb-bg)] text-[var(--nb-text)]">{children}</body>
    </html>
  );
}
