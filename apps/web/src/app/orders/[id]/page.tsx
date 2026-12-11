'use client';

import React, { use } from 'react';
import Link from 'next/link';
import { formatInrPaise } from '@nightbite/localization';
import { NbButton } from '@nightbite/web-ui';
import { useStore } from '@/components/StoreContext';

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { orders } = useStore();
  const order = orders.find((o) => o.orderId === id);

  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center space-y-3">
        <h1 className="font-display text-2xl font-bold">Order Not Found</h1>
        <Link href="/orders"><NbButton>Back to Orders</NbButton></Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-extrabold">{order.orderNumber}</h1>
        <Link href={`/orders/${order.orderId}/track`}><NbButton size="sm">Live Status Timeline</NbButton></Link>
      </div>
      <div className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-5 space-y-3 text-sm">
        <p><strong>Status:</strong> {order.status}</p>
        <p><strong>Handover Point:</strong> {order.hostelLabel}</p>
        <ul className="divide-y divide-[var(--nb-border)] pt-2">
          {order.items.map((i) => (
            <li key={i.variantId} className="flex justify-between py-2">
              <span>{i.quantity} × {i.title}</span>
              <span>{formatInrPaise(i.unitPricePaise * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="flex justify-between font-extrabold border-t border-[var(--nb-border)] pt-3">
          <span>Total Paid (Sandbox)</span>
          <span>{formatInrPaise(order.pricing.totalPayablePaise)}</span>
        </div>
      </div>
    </div>
  );
}
