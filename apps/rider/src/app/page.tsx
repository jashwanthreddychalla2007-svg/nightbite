'use client';

import React, { useState } from 'react';
import { NbButton } from '@nightbite/web-ui';
import { formatInrPaise } from '@nightbite/localization';

export default function RiderPortalPage() {
  const [online, setOnline] = useState(true);
  const [otpInput, setOtpInput] = useState('');
  const [status, setStatus] = useState<'ASSIGNED' | 'PICKED_UP' | 'DELIVERED' | 'FAILED'>('ASSIGNED');
  const [failReason, setFailReason] = useState('');
  const [otpError, setOtpError] = useState<string | null>(null);

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(otpInput)) {
      setOtpError('Enter the 6-digit handover OTP from the customer.');
      return;
    }
    setOtpError(null);
    setStatus('DELIVERED');
  };

  return (
    <main className="mx-auto max-w-md px-4 py-6 space-y-5">
      <header className="flex items-center justify-between border-b border-[var(--nb-border)] pb-3">
        <div>
          <span className="text-[11px] font-bold text-[var(--nb-primary)]">RIDER PORTAL · NO CONTINUOUS SURVEILLANCE</span>
          <h1 className="text-xl font-extrabold">Campus Runner Console</h1>
        </div>
        <NbButton size="sm" variant={online ? 'primary' : 'secondary'} onClick={() => setOnline((v) => !v)}>
          {online ? 'Online' : 'Offline'}
        </NbButton>
      </header>

      <section className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-4 space-y-3 text-sm">
        <div className="flex justify-between">
          <span className="font-bold">NB-DEMO-101</span>
          <span className="rounded bg-[var(--nb-accent)] px-2 py-0.5 text-xs font-bold text-[var(--nb-on-accent)]">{status}</span>
        </div>
        <div className="text-xs space-y-1 text-[var(--nb-text-secondary)]">
          <p><strong>Stop 1:</strong> BH13 Pilot Micro-Stockroom (Sealed Crate)</p>
          <p><strong>Stop 2:</strong> Hostel Courtyard Kitchen (Canteen Counter 1)</p>
          <p><strong>Handover:</strong> BH13 Main Security Gate</p>
          <p><strong>Customer:</strong> {status === 'DELIVERED' || status === 'FAILED' ? 'REDACTED (PII Expired)' : 'A*** (Masked Contact)'}</p>
        </div>

        {status === 'ASSIGNED' && (
          <NbButton className="w-full" onClick={() => setStatus('PICKED_UP')}>Confirm Consolidated Pickup</NbButton>
        )}

        {status === 'PICKED_UP' && (
          <div className="space-y-3 pt-2 border-t border-[var(--nb-border)]">
            <form onSubmit={handleVerifyOtp} className="space-y-2">
              <label htmlFor="rider-otp" className="block text-xs font-bold">Enter 6-Digit Handover OTP (Max 5 Attempts)</label>
              <input
                id="rider-otp"
                inputMode="numeric"
                maxLength={6}
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value)}
                placeholder="000000"
                className="w-full rounded-xl border border-[var(--nb-border)] bg-[var(--nb-bg)] px-3 py-2 text-center text-lg font-bold tracking-widest"
              />
              {otpError && <p className="text-xs text-[var(--nb-danger)]">{otpError}</p>}
              <NbButton type="submit" className="w-full">Verify OTP &amp; Complete Handover</NbButton>
            </form>
            <div className="flex gap-2 pt-2 border-t border-[var(--nb-border)]">
              <input
                value={failReason}
                onChange={(e) => setFailReason(e.target.value)}
                placeholder="Failure reason (e.g. unreachable)"
                className="flex-1 rounded-xl border border-[var(--nb-border)] bg-[var(--nb-bg)] px-2.5 py-1.5 text-xs"
              />
              <NbButton size="sm" variant="danger" onClick={() => setStatus('FAILED')}>Report Failed</NbButton>
            </div>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-4 text-xs">
        <p className="font-bold">Session Earnings (Synthetic Demo)</p>
        <p className="mt-1 text-base font-extrabold text-[var(--nb-primary)]">{formatInrPaise(status === 'DELIVERED' ? 2000 : 0)}</p>
      </section>
    </main>
  );
}
