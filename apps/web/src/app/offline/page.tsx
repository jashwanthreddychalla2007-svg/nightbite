import React from 'react';
import Link from 'next/link';
import { NbButton } from '@nightbite/web-ui';

export default function OfflinePage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center space-y-4">
      <h1 className="font-display text-2xl font-extrabold">You Are Offline</h1>
      <p className="text-sm text-[var(--nb-text-secondary)]">
        NIGHTBITE requires an active network connection to verify live stock, prices, and payments.
      </p>
      <Link href="/"><NbButton>Retry Connection</NbButton></Link>
    </div>
  );
}
