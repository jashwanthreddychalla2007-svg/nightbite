'use client';

import React, { useState } from 'react';
import { NbButton } from '@nightbite/web-ui';

interface BatchRow {
  id: string;
  sku: string;
  name: string;
  batchCode: string;
  expiryDate: string;
  qtyAvailable: number;
  qtyReserved: number;
  status: 'ACTIVE' | 'QUARANTINED' | 'RECALLED';
}

export default function OperationsPortalPage() {
  const [batches, setBatches] = useState<BatchRow[]>([
    { id: 'b1', sku: 'NB-SNK-001', name: 'Kettle Masala Crunch Chips', batchCode: 'DEMO-BATCH-001', expiryDate: '2027-06-30', qtyAvailable: 38, qtyReserved: 2, status: 'ACTIVE' },
    { id: 'b2', sku: 'NB-BEV-001', name: 'Chilled Cold Brew Coffee Can', batchCode: 'DEMO-BATCH-002', expiryDate: '2027-05-15', qtyAvailable: 36, qtyReserved: 4, status: 'ACTIVE' },
    { id: 'b3', sku: 'NB-INS-001', name: 'Hot Cup Masala Noodles', batchCode: 'DEMO-BATCH-003', expiryDate: '2027-08-01', qtyAvailable: 40, qtyReserved: 0, status: 'ACTIVE' },
  ]);

  const toggleStatus = (id: string, next: BatchRow['status']) => {
    setBatches((prev) => prev.map((b) => (b.id === id ? { ...b, status: next } : b)));
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <header className="border-b border-[var(--nb-border)] pb-4">
        <span className="text-xs font-bold text-[var(--nb-primary)]">OPERATIONS &amp; INVENTORY PORTAL · SYNTHETIC DEMO</span>
        <h1 className="text-2xl font-extrabold">FEFO Stockroom, Picking &amp; Recall Control</h1>
        <p className="text-xs text-[var(--nb-text-muted)]">Warehouse: WH-LPU-BH13 · Enforces First-Expired-First-Out rotation and blocks quarantined/expired batches from sale.</p>
      </header>

      <section className="overflow-x-auto rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[var(--nb-border)] text-[var(--nb-text-muted)]">
            <tr>
              <th className="p-3">SKU</th>
              <th className="p-3">Product</th>
              <th className="p-3">Batch</th>
              <th className="p-3">Expiry (FEFO)</th>
              <th className="p-3">Available</th>
              <th className="p-3">Reserved</th>
              <th className="p-3">Status</th>
              <th className="p-3">Controls</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--nb-border)]">
            {batches.map((b) => (
              <tr key={b.id}>
                <td className="p-3 font-mono">{b.sku}</td>
                <td className="p-3 font-semibold">{b.name}</td>
                <td className="p-3">{b.batchCode}</td>
                <td className="p-3">{b.expiryDate}</td>
                <td className="p-3 font-bold">{b.qtyAvailable}</td>
                <td className="p-3">{b.qtyReserved}</td>
                <td className="p-3 font-bold">{b.status}</td>
                <td className="p-3 flex gap-2">
                  {b.status === 'ACTIVE' ? (
                    <>
                      <NbButton size="sm" variant="secondary" onClick={() => toggleStatus(b.id, 'QUARANTINED')}>Quarantine</NbButton>
                      <NbButton size="sm" variant="danger" onClick={() => toggleStatus(b.id, 'RECALLED')}>Recall</NbButton>
                    </>
                  ) : (
                    <NbButton size="sm" onClick={() => toggleStatus(b.id, 'ACTIVE')}>Restore</NbButton>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}
