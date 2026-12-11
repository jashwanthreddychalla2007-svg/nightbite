'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { NbButton } from '@nightbite/web-ui';

export default function PrivacyDashboardPage() {
  const [analyticsOptIn, setAnalyticsOptIn] = useState(false); // Off by default
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [exported, setExported] = useState(false);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 space-y-6">
      <h1 className="font-display text-2xl sm:text-3xl font-extrabold">Privacy Dashboard (DPDP Act 2023)</h1>
      <div className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-6 space-y-4 text-sm">
        <label className="flex items-center justify-between cursor-pointer">
          <span><strong>Optional Analytics</strong> (never sells data; disabled by default)</span>
          <input type="checkbox" checked={analyticsOptIn} onChange={(e) => setAnalyticsOptIn(e.target.checked)} className="h-5 w-5" />
        </label>
        <label className="flex items-center justify-between border-t border-[var(--nb-border)] pt-3 cursor-pointer">
          <span><strong>Marketing Consent</strong> (affirmative opt-in required)</span>
          <input type="checkbox" checked={marketingOptIn} onChange={(e) => setMarketingOptIn(e.target.checked)} className="h-5 w-5" />
        </label>
        <div className="flex flex-wrap gap-3 pt-4 border-t border-[var(--nb-border)]">
          <NbButton variant="secondary" onClick={() => setExported(true)}>Request Data Export (JSON)</NbButton>
          <Link href="/account/delete"><NbButton variant="danger">Delete My Account</NbButton></Link>
          <Link href="/support/tickets"><NbButton variant="ghost">Submit Grievance</NbButton></Link>
        </div>
        {exported && (
          <p className="text-xs text-[var(--nb-success)]">Data export endpoint ready at GET /api/v1/privacy/export when signed in.</p>
        )}
      </div>
    </div>
  );
}
