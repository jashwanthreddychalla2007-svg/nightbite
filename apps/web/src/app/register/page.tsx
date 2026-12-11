'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { NbButton } from '@nightbite/web-ui';

export default function RegisterPage() {
  const [marketingOptIn, setMarketingOptIn] = useState(false); // Never preselected
  const [acceptedPolicies, setAcceptedPolicies] = useState(false);
  const [done, setDone] = useState(false);

  return (
    <div className="mx-auto max-w-md px-4 py-12 space-y-5">
      <h1 className="font-display text-2xl font-extrabold">Create NIGHTBITE Account</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (acceptedPolicies) setDone(true);
        }}
        className="space-y-4 rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-6 text-sm"
      >
        <div>
          <label htmlFor="reg-name" className="block text-xs font-bold mb-1">Full Name</label>
          <input id="reg-name" required autoComplete="name" className="w-full rounded-xl border border-[var(--nb-border)] bg-[var(--nb-bg)] px-3 py-2" />
        </div>
        <div>
          <label htmlFor="reg-email" className="block text-xs font-bold mb-1">Email</label>
          <input id="reg-email" type="email" required autoComplete="email" className="w-full rounded-xl border border-[var(--nb-border)] bg-[var(--nb-bg)] px-3 py-2" />
        </div>
        <div>
          <label htmlFor="reg-pass" className="block text-xs font-bold mb-1">Password (min 12 characters)</label>
          <input id="reg-pass" type="password" minLength={12} required autoComplete="new-password" className="w-full rounded-xl border border-[var(--nb-border)] bg-[var(--nb-bg)] px-3 py-2" />
        </div>
        <label className="flex items-start gap-2 text-xs cursor-pointer">
          <input type="checkbox" checked={acceptedPolicies} onChange={(e) => setAcceptedPolicies(e.target.checked)} required className="mt-0.5 h-4 w-4" />
          <span>I accept the <Link href="/terms-and-conditions" className="underline">Terms</Link> and <Link href="/privacy-policy" className="underline">Privacy Policy</Link>.</span>
        </label>
        <label className="flex items-start gap-2 text-xs cursor-pointer">
          <input type="checkbox" checked={marketingOptIn} onChange={(e) => setMarketingOptIn(e.target.checked)} className="mt-0.5 h-4 w-4" />
          <span>Optional: Receive campus offer updates (off by default).</span>
        </label>
        <NbButton type="submit" className="w-full" disabled={!acceptedPolicies}>Create Account</NbButton>
        {done && <p className="text-xs text-[var(--nb-success)]">Registration payload ready for POST /api/v1/auth/register.</p>}
      </form>
    </div>
  );
}
