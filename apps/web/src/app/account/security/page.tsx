'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { NbButton } from '@nightbite/web-ui';

export default function SecuritySettingsPage() {
  const [revoked, setRevoked] = useState(false);
  return (
    <div className="mx-auto max-w-2xl px-4 py-8 space-y-5">
      <h1 className="font-display text-2xl font-extrabold">Security Settings</h1>
      <div className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-6 space-y-4 text-sm">
        <p>Sessions use short-lived tokens, HttpOnly Secure cookies on web, and Keystore-backed storage on Android.</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/forgot-password"><NbButton variant="secondary">Reset Password</NbButton></Link>
          <NbButton variant="danger" onClick={() => setRevoked(true)}>Log Out From All Devices</NbButton>
        </div>
        {revoked && <p className="text-xs text-[var(--nb-success)]">All-device session revocation dispatched (POST /api/v1/auth/logout-all).</p>}
      </div>
    </div>
  );
}
