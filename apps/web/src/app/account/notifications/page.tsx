'use client';

import React, { useState } from 'react';

export default function NotificationSettingsPage() {
  const [promoPush, setPromoPush] = useState(false); // Never preselected
  const [promoEmail, setPromoEmail] = useState(false);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 space-y-5">
      <h1 className="font-display text-2xl font-extrabold">Notification Preferences</h1>
      <div className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-6 space-y-4 text-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-bold">Transactional Order &amp; OTP Alerts</p>
            <p className="text-xs text-[var(--nb-text-muted)]">Required for payment confirmation, preparation status, and handover OTP.</p>
          </div>
          <span className="text-xs font-bold text-[var(--nb-success)]">Always Active</span>
        </div>
        <label className="flex items-center justify-between pt-3 border-t border-[var(--nb-border)] cursor-pointer">
          <div>
            <p className="font-bold">Optional Promotional Push</p>
            <p className="text-xs text-[var(--nb-text-muted)]">Opt-in only. Off by default.</p>
          </div>
          <input type="checkbox" checked={promoPush} onChange={(e) => setPromoPush(e.target.checked)} className="h-5 w-5" />
        </label>
        <label className="flex items-center justify-between pt-3 border-t border-[var(--nb-border)] cursor-pointer">
          <div>
            <p className="font-bold">Optional Promotional Email</p>
            <p className="text-xs text-[var(--nb-text-muted)]">Opt-in only. Off by default.</p>
          </div>
          <input type="checkbox" checked={promoEmail} onChange={(e) => setPromoEmail(e.target.checked)} className="h-5 w-5" />
        </label>
      </div>
    </div>
  );
}
