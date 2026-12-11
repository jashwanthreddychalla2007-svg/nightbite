'use client';

import React, { useState } from 'react';
import { buildOrderCaptureLedgerEntries } from '@nightbite/business-rules';
import { formatInrPaise } from '@nightbite/localization';
import { NbButton } from '@nightbite/web-ui';

export default function FinancePortalPage() {
  const [settlementStatus, setSettlementStatus] = useState<'PENDING_APPROVAL' | 'APPROVED' | 'PAID'>('PENDING_APPROVAL');
  const [utr, setUtr] = useState('');

  const gmvPaise = 42000;
  const ownedStockRevenuePaise = 18200;
  const partnerCollectionsPaise = 23800;
  const commissionRevenuePaise = 2856;
  const partnerLiabilityPaise = 20944;
  const deliveryRevenuePaise = 3000;

  const sampleLedger = buildOrderCaptureLedgerEntries({
    totalCapturedPaise: 46190,
    ownedStockGrossPaise: ownedStockRevenuePaise,
    ownedStockGstPaise: 1950,
    partnerGrossPaise: partnerCollectionsPaise,
    partnerCommissionPaise: commissionRevenuePaise,
    partnerNetPayablePaise: partnerLiabilityPaise,
    sec95GstPaise: 1190,
    deliveryFeePaise: deliveryRevenuePaise,
    discountPaise: 0,
    partnerId: '22222222-2222-4222-8222-222222222201',
  });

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
          <p className="text-xs text-[var(--nb-text-muted)]">Net Payout: {formatInrPaise(partnerLiabilityPaise)} · Status: {settlementStatus} {utr ? `· UTR: ${utr}` : ''}</p>
        </div>
        <div className="flex items-center gap-2">
          {settlementStatus === 'PENDING_APPROVAL' && (
            <NbButton size="sm" onClick={() => setSettlementStatus('APPROVED')}>Approve Settlement</NbButton>
          )}
          {settlementStatus === 'APPROVED' && (
            <>
              <input value={utr} onChange={(e) => setUtr(e.target.value)} placeholder="Bank UTR Ref" className="rounded-lg border border-[var(--nb-border)] bg-[var(--nb-bg)] px-2.5 py-1.5 text-xs" />
              <NbButton size="sm" onClick={() => { if (utr.trim()) setSettlementStatus('PAID'); }}>Mark Paid</NbButton>
            </>
          )}
        </div>
      </section>

      <section className="overflow-x-auto rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)]">
        <div className="p-4 border-b border-[var(--nb-border)]">
          <h2 className="font-bold text-sm">Balanced Double-Entry Journal Preview (Sum Debits = Sum Credits)</h2>
        </div>
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[var(--nb-border)] text-[var(--nb-text-muted)]">
            <tr><th className="p-3">Ledger Account</th><th className="p-3">Side</th><th className="p-3">Amount</th></tr>
          </thead>
          <tbody className="divide-y divide-[var(--nb-border)]">
            {sampleLedger.map((e, i) => (
              <tr key={i}>
                <td className="p-3 font-mono">{e.accountCode}</td>
                <td className="p-3 font-bold">{e.side}</td>
                <td className="p-3">{formatInrPaise(e.amountPaise)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
