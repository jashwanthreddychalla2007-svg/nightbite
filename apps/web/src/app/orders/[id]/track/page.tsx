'use client';

import React, { use } from 'react';
import Link from 'next/link';
import { CheckCircle2, Circle } from 'lucide-react';
import { NbButton } from '@nightbite/web-ui';
import { useStore } from '@/components/StoreContext';

const STAGES = [
  { key: 'PAYMENT_PENDING', label: 'Order Placed & Payment Pending' },
  { key: 'CONFIRMED', label: 'Payment Confirmed' },
  { key: 'IN_PREPARATION', label: 'Packing Stock / Preparing Fresh Food' },
  { key: 'READY_FOR_PICKUP', label: 'Consolidated & Ready for Rider' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery to Approved Gate' },
  { key: 'DELIVERED', label: 'Delivered (OTP Verified)' },
] as const;

export default function OrderTrackingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { orders, advanceTestOrderStatus } = useStore();
  const order = orders.find((o) => o.orderId === id);

  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center space-y-3">
        <h1 className="font-display text-2xl font-bold">Order Not Found</h1>
        <Link href="/orders"><NbButton>Back to Orders</NbButton></Link>
      </div>
    );
  }

  const currentIdx = STAGES.findIndex((s) => s.key === order.status);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold">Order Tracking</h1>
          <p className="text-xs text-[var(--nb-text-muted)]">{order.orderNumber} · Status-based tracking (no fabricated GPS map)</p>
        </div>
        {order.isTestOrder && order.status !== 'DELIVERED' && (
          <NbButton size="sm" variant="secondary" onClick={() => advanceTestOrderStatus(order.orderId)}>
            Simulate Next Stage
          </NbButton>
        )}
      </div>

      <ol className="space-y-4 rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-6">
        {STAGES.map((stage, idx) => {
          const done = idx <= currentIdx;
          return (
            <li key={stage.key} className="flex items-center gap-3 text-sm">
              {done ? (
                <CheckCircle2 className="h-5 w-5 text-[var(--nb-success)] shrink-0" />
              ) : (
                <Circle className="h-5 w-5 text-[var(--nb-text-muted)] shrink-0" />
              )}
              <span className={done ? 'font-bold text-[var(--nb-text)]' : 'text-[var(--nb-text-muted)]'}>
                {stage.label}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
