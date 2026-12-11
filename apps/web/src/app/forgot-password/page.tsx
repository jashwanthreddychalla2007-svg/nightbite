'use client';

import React, { useState } from 'react';
import { NbButton } from '@nightbite/web-ui';

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  return (
    <div className="mx-auto max-w-md px-4 py-12 space-y-4">
      <h1 className="font-display text-2xl font-extrabold">Password Recovery</h1>
      <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="space-y-4 rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-6">
        <div>
          <label htmlFor="rec-email" className="block text-xs font-bold mb-1">Registered Email</label>
          <input id="rec-email" type="email" required className="w-full rounded-xl border border-[var(--nb-border)] bg-[var(--nb-bg)] px-3 py-2 text-sm" />
        </div>
        <NbButton type="submit" className="w-full">Send Recovery Link</NbButton>
        {sent && <p className="text-xs text-[var(--nb-text-secondary)]">If an account exists for that email, recovery instructions have been dispatched.</p>}
      </form>
    </div>
  );
}
