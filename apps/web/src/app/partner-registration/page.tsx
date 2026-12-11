'use client';

import React, { useState } from 'react';
import { NbButton } from '@nightbite/web-ui';

export default function PartnerRegistrationPage() {
  const [submitted, setSubmitted] = useState(false);
  return (
    <div className="mx-auto max-w-xl px-4 py-10 space-y-5">
      <h1 className="font-display text-2xl sm:text-3xl font-extrabold">Canteen Partner Onboarding Inquiry</h1>
      <p className="text-xs text-[var(--nb-text-secondary)]">
        Approved campus canteen partners require valid FSSAI registration/license, GST details (where applicable), and university authorization.
      </p>
      <form onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }} className="space-y-4 rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-6 text-sm">
        <div><label htmlFor="p-name" className="block text-xs font-bold mb-1">Canteen / Business Name</label><input id="p-name" required className="w-full rounded-xl border border-[var(--nb-border)] bg-[var(--nb-bg)] px-3 py-2" /></div>
        <div><label htmlFor="p-fssai" className="block text-xs font-bold mb-1">14-Digit FSSAI License / Registration Number</label><input id="p-fssai" required pattern="\d{14}" className="w-full rounded-xl border border-[var(--nb-border)] bg-[var(--nb-bg)] px-3 py-2" /></div>
        <div><label htmlFor="p-email" className="block text-xs font-bold mb-1">Contact Email</label><input id="p-email" type="email" required className="w-full rounded-xl border border-[var(--nb-border)] bg-[var(--nb-bg)] px-3 py-2" /></div>
        <NbButton type="submit">Submit Onboarding Application</NbButton>
        {submitted && <p className="text-xs text-[var(--nb-success)]">Application recorded for operations &amp; FSSAI document verification.</p>}
      </form>
    </div>
  );
}
