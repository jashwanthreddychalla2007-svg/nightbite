'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import { NbButton } from '@nightbite/web-ui';
import { useStore } from '@/components/StoreContext';

function PaymentStatusContent() {
  const params = useSearchParams();
  const orderId = params.get('orderId');
  const { orders } = useStore();
  const order = orders.find((o) => o.orderId === orderId);

  return (
    <div className="mx-auto max-w-xl px-4 py-12 text-center space-y-5">
      <CheckCircle2 className="mx-auto h-14 w-14 text-[var(--nb-success)]" />
      <h1 className="font-display text-2xl sm:text-3xl font-extrabold">Sandbox Payment Confirmed</h1>
      <p className="text-sm text-[var(--nb-text-secondary)]">
        {order
          ? `Test Order ${order.orderNumber} is confirmed for ${order.hostelLabel}.`
          : 'Your sandbox order has been recorded.'}
      </p>
      {order?.handoverOtpPreview && (
        <div className="rounded-2xl border border-[var(--nb-primary)] bg-[var(--nb-surface)] p-4 text-sm">
          <p className="text-xs text-[var(--nb-text-muted)]">Sandbox Delivery Handover OTP (share only at gate handover)</p>
          <p className="mt-1 font-display text-2xl font-extrabold tracking-widest text-[var(--nb-primary)]">
            {order.handoverOtpPreview}
          </p>
        </div>
      )}
      <div className="flex justify-center gap-3">
        {orderId && (
          <Link href={`/orders/${orderId}/track`}>
            <NbButton size="lg">Track Order Status</NbButton>
          </Link>
        )}
        <Link href="/orders"><NbButton variant="secondary" size="lg">Order History</NbButton></Link>
      </div>
    </div>
  );
}

export default function PaymentStatusPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-xl px-4 py-12 text-center text-sm">Loading payment status...</div>}>
      <PaymentStatusContent />
    </Suspense>
  );
}
