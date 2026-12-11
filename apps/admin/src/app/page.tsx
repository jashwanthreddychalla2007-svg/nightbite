'use client';

import React, { useState } from 'react';
import { DEFAULT_PILOT_ASSUMPTIONS } from '@nightbite/business-rules';
import { formatInrPaise } from '@nightbite/localization';
import { NbButton, NbThemeSwitcher } from '@nightbite/web-ui';
import type { ThemeMode } from '@nightbite/domain-types';

export default function SuperAdminPage() {
  const [theme, setTheme] = useState<ThemeMode>('midnight');
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [campusSuspended, setCampusSuspended] = useState(false);
  const [commissionBps, setCommissionBps] = useState(DEFAULT_PILOT_ASSUMPTIONS.defaultCommissionBps);
  const [deliveryFeePaise, setDeliveryFeePaise] = useState(DEFAULT_PILOT_ASSUMPTIONS.defaultDeliveryFeePaise);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--nb-border)] pb-4">
        <div>
          <span className="text-xs font-bold text-[var(--nb-warning)]">SUPER ADMIN CONTROL CENTER · MFA REQUIRED · DEMO DATA LABELED</span>
          <h1 className="text-2xl font-extrabold">NIGHTBITE Governance &amp; Configuration</h1>
        </div>
        <NbThemeSwitcher
          theme={theme}
          onChange={(next) => {
            setTheme(next);
            document.documentElement.setAttribute('data-theme', next === 'system' ? 'midnight' : next);
          }}
        />
      </header>

      {/* Emergency Controls */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-5 flex items-center justify-between">
          <div>
            <h2 className="font-bold">Maintenance Mode</h2>
            <p className="text-xs text-[var(--nb-text-muted)]">Blocks new checkout requests platform-wide.</p>
          </div>
          <NbButton size="sm" variant={maintenanceMode ? 'danger' : 'secondary'} onClick={() => setMaintenanceMode((v) => !v)}>
            {maintenanceMode ? 'ACTIVE (Click to Clear)' : 'Enable Maintenance'}
          </NbButton>
        </div>
        <div className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-5 flex items-center justify-between">
          <div>
            <h2 className="font-bold">LPU Campus Emergency Suspension</h2>
            <p className="text-xs text-[var(--nb-text-muted)]">Immediately suspends LPU-MAIN &amp; BH13 serviceability.</p>
          </div>
          <NbButton size="sm" variant={campusSuspended ? 'danger' : 'secondary'} onClick={() => setCampusSuspended((v) => !v)}>
            {campusSuspended ? 'SUSPENDED' : 'Suspend Campus'}
          </NbButton>
        </div>
      </section>

      {/* Configurable Business Planning Assumptions */}
      <section className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-6 space-y-4">
        <h2 className="text-lg font-extrabold">Configurable Business Rules (Planning Assumptions — Not Hardcoded)</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-sm">
          <div>
            <label htmlFor="cfg-comm" className="block text-xs font-bold mb-1">Partner Commission (bps)</label>
            <input id="cfg-comm" type="number" min={0} max={5000} value={commissionBps} onChange={(e) => setCommissionBps(Number(e.target.value))} className="w-full rounded-xl border border-[var(--nb-border)] bg-[var(--nb-bg)] px-3 py-2" />
            <p className="mt-1 text-xs text-[var(--nb-text-muted)]">{(commissionBps / 100).toFixed(2)}% (Proposed 12%)</p>
          </div>
          <div>
            <label htmlFor="cfg-fee" className="block text-xs font-bold mb-1">Delivery Fee (paise)</label>
            <input id="cfg-fee" type="number" min={0} step={100} value={deliveryFeePaise} onChange={(e) => setDeliveryFeePaise(Number(e.target.value))} className="w-full rounded-xl border border-[var(--nb-border)] bg-[var(--nb-bg)] px-3 py-2" />
            <p className="mt-1 text-xs text-[var(--nb-text-muted)]">{formatInrPaise(deliveryFeePaise)} (Proposed ₹15–₹20)</p>
          </div>
          <div className="rounded-xl bg-[var(--nb-bg)] p-3 text-xs">
            <p className="font-bold">Pilot Limits</p>
            <p className="mt-1 text-[var(--nb-text-muted)]">Max Partners/Order: {DEFAULT_PILOT_ASSUMPTIONS.maxPartnersPerOrder}</p>
            <p className="text-[var(--nb-text-muted)]">Max Pickup Points: {DEFAULT_PILOT_ASSUMPTIONS.maxPickupPoints}</p>
          </div>
          <div className="rounded-xl bg-[var(--nb-bg)] p-3 text-xs">
            <p className="font-bold">Pilot Schedule</p>
            <p className="mt-1 text-[var(--nb-text-muted)]">{DEFAULT_PILOT_ASSUMPTIONS.operatingHours}</p>
            <p className="text-[var(--nb-text-muted)]">University Permission: PROPOSED_PENDING</p>
          </div>
        </div>
      </section>

      {/* Modules Registry */}
      <section className="grid gap-3 sm:grid-cols-3 text-xs">
        {[
          'Campus & Hostel Serviceability',
          'Roles, Permissions & Staff MFA',
          'Partner & FSSAI Document Verification',
          'Catalogue & Legal Metrology Gates',
          'Refund Approvals & Settlements',
          'DPDP Privacy Requests & Audit Logs',
        ].map((mod) => (
          <div key={mod} className="rounded-xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-4 font-semibold">
            {mod}
          </div>
        ))}
      </section>
    </main>
  );
}
