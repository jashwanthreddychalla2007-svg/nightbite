'use client';

import React from 'react';
import Link from 'next/link';
import { formatInrPaise } from '@nightbite/localization';
import { NbButton } from '@nightbite/web-ui';
import { useStore } from '@/components/StoreContext';

export default function OrdersPage() {
  const { orders } = useStore();
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <h1 className="font-display text-2xl font-extrabold">Order History</h1>
      {orders.length === 0 ? (
        <div className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-8 text-center space-y-3">
          <p className="font-bold">No orders yet.</p>
          <Link href="/browse"><NbButton>Start Ordering</NbButton></Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <div key={o.orderId} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-5">
              <div>
                <p className="font-display font-bold">{o.orderNumber} {o.isTestOrder && <span className="text-xs text-[var(--nb-warning)]">(SANDBOX)</span>}</p>
                <p className="text-xs text-[var(--nb-text-muted)]">{o.hostelLabel} · {o.items.length} items · {formatInrPaise(o.pricing.totalPayablePaise)}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="rounded-lg bg-[var(--nb-accent)] px-2.5 py-1 text-xs font-bold text-[var(--nb-on-accent)]">{o.status}</span>
                <Link href={`/orders/${o.orderId}/track`}><NbButton size="sm">Track</NbButton></Link>
                <Link href={`/orders/${o.orderId}`}><NbButton size="sm" variant="secondary">Details</NbButton></Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
