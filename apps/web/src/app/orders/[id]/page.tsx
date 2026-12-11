'use client';

import React, { use, useState } from 'react';
import Link from 'next/link';
import { canCancelOrder } from '@nightbite/business-rules';
import { formatInrPaise } from '@nightbite/localization';
import { NbButton } from '@nightbite/web-ui';
import { useStore } from '@/components/StoreContext';

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { orders, cancelTestOrder } = useStore();
  const [cancelMsg, setCancelMsg] = useState<string | null>(null);
  const order = orders.find((o) => o.orderId === id);

  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 text-center space-y-3">
        <h1 className="font-display text-2xl font-bold">Order Not Found</h1>
        <Link href="/orders"><NbButton>Back to Orders</NbButton></Link>
      </div>
    );
  }

  const retailItems = order.items.filter((i) => i.taxClassification === 'PACKAGED_GOODS_GST');
  const restaurantItems = order.items.filter((i) => i.taxClassification === 'ECO_SEC_9_5_RESTAURANT');
  const eligibleCancel = canCancelOrder(
    order.status,
    order.status === 'IN_PREPARATION' && restaurantItems.length > 0,
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold">{order.orderNumber}</h1>
          <p className="text-xs text-[var(--nb-text-muted)]">Status: {order.status} · {order.hostelLabel}</p>
        </div>
        <div className="flex gap-2">
          <Link href={`/orders/${order.orderId}/track`}><NbButton size="sm">Live Status Timeline</NbButton></Link>
          {eligibleCancel && (
            <NbButton
              size="sm"
              variant="danger"
              onClick={() => {
                const res = cancelTestOrder(order.orderId, 'Customer requested cancellation');
                setCancelMsg(res.message);
              }}
            >
              Cancel Order
            </NbButton>
          )}
        </div>
      </div>

      {cancelMsg && <p className="rounded-xl bg-[var(--nb-surface)] p-3 text-xs font-semibold text-[var(--nb-warning)]">{cancelMsg}</p>}

      <div className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-5 space-y-3 text-sm">
        <h2 className="font-display font-bold">Items &amp; Tax Classification</h2>
        <ul className="divide-y divide-[var(--nb-border)]">
          {order.items.map((i, idx) => (
            <li key={`${i.variantId}-${idx}`} className="flex justify-between py-2">
              <div>
                <p>{i.quantity} × {i.title}</p>
                <p className="text-[11px] text-[var(--nb-text-muted)]">
                  {i.taxClassification === 'ECO_SEC_9_5_RESTAURANT'
                    ? 'ECO Sec 9(5) Restaurant Service (5% GST)'
                    : 'Packaged Retail Goods (MRP-inclusive GST)'}
                </p>
              </div>
              <span className="font-bold">{formatInrPaise(i.unitPricePaise * i.quantity)}</span>
            </li>
          ))}
        </ul>

        <div className="space-y-1 border-t border-[var(--nb-border)] pt-3 text-xs text-[var(--nb-text-secondary)]">
          <div className="flex justify-between"><span>Retail Packaged Items</span><span>{retailItems.length} line(s)</span></div>
          <div className="flex justify-between"><span>Sec 9(5) Canteen Items</span><span>{restaurantItems.length} line(s)</span></div>
          {order.couponCode && (
            <div className="flex justify-between text-[var(--nb-success)]">
              <span>Coupon ({order.couponCode})</span><span>−{formatInrPaise(order.pricing.discountPaise)}</span>
            </div>
          )}
          <div className="flex justify-between"><span>Extracted / Add-on GST</span><span>{formatInrPaise(order.pricing.taxPaise)}</span></div>
          <div className="flex justify-between"><span>Delivery Fee</span><span>{formatInrPaise(order.pricing.deliveryFeePaise)}</span></div>
        </div>

        <div className="flex justify-between font-extrabold border-t border-[var(--nb-border)] pt-3 text-base">
          <span>Total Paid (Sandbox)</span>
          <span>{formatInrPaise(order.pricing.totalPayablePaise)}</span>
        </div>
      </div>
    </div>
  );
}
