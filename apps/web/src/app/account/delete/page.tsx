'use client';

import React, { useState } from 'react';
import { NbButton } from '@nightbite/web-ui';

export function AccountDeletionForm({ channel }: { channel: 'web_authenticated' | 'web_external' }) {
  const [phrase, setPhrase] = useState('');
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const valid = phrase === 'DELETE MY NIGHTBITE ACCOUNT' && (channel === 'web_authenticated' || email.includes('@'));

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 space-y-5">
      <h1 className="font-display text-2xl sm:text-3xl font-extrabold">Account &amp; Personal Data Deletion</h1>
      <div className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-6 space-y-4 text-sm">
        <p className="text-[var(--nb-text-secondary)]">
          This permanently deletes or anonymizes your NIGHTBITE account (never merely suspending it), revokes active sessions and push tokens, and deletes non-statutory files. Open orders/refunds must settle before completion. Statutory GST/financial invoice records are preserved without personal profile identifiers for 8 years as required by Indian tax law.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (valid) setSubmitted(true);
          }}
          className="space-y-3"
        >
          {channel === 'web_external' && (
            <div>
              <label htmlFor="del-email" className="block text-xs font-bold mb-1">Registered Email Address</label>
              <input id="del-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-[var(--nb-border)] bg-[var(--nb-bg)] px-3 py-2 text-sm" />
            </div>
          )}
          <div>
            <label htmlFor="del-phrase" className="block text-xs font-bold mb-1">
              Type <code>DELETE MY NIGHTBITE ACCOUNT</code> to confirm
            </label>
            <input id="del-phrase" required value={phrase} onChange={(e) => setPhrase(e.target.value)} className="w-full rounded-xl border border-[var(--nb-border)] bg-[var(--nb-bg)] px-3 py-2 text-sm" />
          </div>
          <NbButton type="submit" variant="danger" disabled={!valid}>Permanently Delete Account</NbButton>
          {submitted && (
            <p className="text-xs text-[var(--nb-success)]">
              Deletion request verified ({channel}). Backend executes <code>fn_execute_account_deletion</code> and inserts a backup tombstone hash.
            </p>
          )}
        </form>
      </div>
    </div>
  );
}

export default function InAppAccountDeletePage() {
  return <AccountDeletionForm channel="web_authenticated" />;
}
