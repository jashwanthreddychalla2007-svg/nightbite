import React from 'react';
import Link from 'next/link';
import { NbButton } from '@nightbite/web-ui';

export default function SupportPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 space-y-6">
      <h1 className="font-display text-2xl sm:text-3xl font-extrabold">Customer Support &amp; Grievance Redressal</h1>
      <div className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-6 space-y-3 text-sm">
        <p><strong>Acknowledgement SLA:</strong> Within 48 hours of submission.</p>
        <p><strong>Resolution SLA:</strong> Within 1 month (30 days) per Consumer Protection (E-Commerce) Rules.</p>
        <p><strong>Grievance Officer:</strong> [GRIEVANCE_OFFICER_PENDING_APPOINTMENT] · grievance@nightbite.example</p>
        <Link href="/support/tickets" className="inline-block pt-2"><NbButton>Raise or View Support Tickets</NbButton></Link>
      </div>
    </div>
  );
}
