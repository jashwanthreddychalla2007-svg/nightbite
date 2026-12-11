'use client';

import React, { useState } from 'react';
import { formatInrPaise } from '@nightbite/localization';
import { NbButton } from '@nightbite/web-ui';

export default function FinancePortalPage() {
  const [settlementStatus, setSettlementStatus] = useState<'PENDING_APPROVAL' | 'APPROVED' | 'PAID'>('PENDING_APPROVAL');

  // Clearly labeled synthetic demonstration figures in integer paise
  const gmvPaise = 42000;
  const ownedStockRevenuePaise = 18200;
  const partnerCollectionsPaise = 23800;
  const commissionRevenuePaise = 2856; // 12% of partnerCollectionsPaise
  const partnerLiabilityPaise = 20944;
  const deliveryRevenuePaise = 3000;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <header className="border-b border-[var(--nb-border)] pb-4">
        <span className="text-xs font-bold text-[var(--nb-warning)]">FINANCE &amp; LEDGER · SYNTHETIC SAMPLE DATA ONLY</span>
        <h1 className="text-2xl font-extrabold">Double-Entry Ledger &amp; Partner Settlements</h1>
        <p className="text-xs text-[var(--nb-text-muted)]">
          Partner pass-through collections are never misclassified as NIGHTBITE revenue. Requires MFA &amp; CA/tax review before live activation.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6 text-xs">
        <div className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-4"><p className="text-[var(--nb-text-muted)]">Total GMV (Demo)</p><p className="mt-1 text-lg font-extrabold">{formatInrPaise(gmvPaise)}</p></div>
        <div className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-4"><p className="text-[var(--nb-text-muted)]">Owned Stock Rev</p><p className="mt-1 text-lg font-extrabold">{formatInrPaise(ownedStockRevenuePaise)}</p></div>
        <div className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-4"><p className="text-[var(--nb-text-muted)]">Partner Collections</p><p className="mt-1 text-lg font-extrabold">{formatInrPaise(partnerCollectionsPaise)}</p></div>
        <div className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-4"><p className="text-[var(--nb-text-muted)]">Commission (12%)</p><p className="mt-1 text-lg font-extrabold text-[var(--nb-success)]">{formatInrPaise(commissionRevenuePaise)}</p></div>
        <div className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-4"><p className="text-[var(--nb-text-muted)]">Partner Payable</p><p className="mt-1 text-lg font-extrabold">{formatInrPaise(partnerLiabilityPaise)}</p></div>
        <div className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-4"><p className="text-[var(--nb-text-muted)]">Delivery Revenue</p><p className="mt-1 text-lg font-extrabold">{formatInrPaise(deliveryRevenuePaise)}</p></div>
      </section>

      <section className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-bold">Weekly Settlement #STL-DEMO-W50 — Hostel Courtyard Kitchen</h2>
          <p className="text-xs text-[var(--nb-text-muted)]">Net Payout: {formatInrPaise(partnerLiabilityPaise)} · Status: {settlementStatus}</p>
        </div>
        <div className="flex gap-2">
          {settlementStatus === 'PENDING_APPROVAL' && (
            <NbButton size="sm" onClick={() => setSettlementStatus('APPROVED')}>Approve Settlement</NbButton>
          )}
          {settlementStatus === 'APPROVED' && (
            <NbButton size="sm" onClick={() => setSettlementStatus('PAID')}>Record Payout UTR</NbButton>
          )}
        </div>
      </section>
    </main>
  );
}
