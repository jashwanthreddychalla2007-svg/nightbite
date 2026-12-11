'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertTriangle, CheckCircle2, Lock, Tag } from 'lucide-react';
import { NbButton } from '@nightbite/web-ui';
import { formatInrPaise } from '@nightbite/localization';
import { useStore } from '@/components/StoreContext';

export default function CheckoutPage() {
  const router = useRouter();
  const {
    cartItems,
    pricing,
    selectedHostel,
    appliedCoupon,
    applyCouponCode,
    removeCouponCode,
    placeTestOrder,
  } = useStore();
  const [note, setNote] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (cartItems.length === 0 || !pricing) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center space-y-4">
        <h1 className="font-display text-2xl font-extrabold">Nothing to Checkout</h1>
        <p className="text-sm text-[var(--nb-text-secondary)]">Add items to your cart before checking out.</p>
        <Link href="/browse"><NbButton>Return to Store</NbButton></Link>
      </div>
    );
  }

  const handleApplyCoupon = () => {
    const res = applyCouponCode(couponInput);
    setCouponFeedback(res.message);
  };

  const handleConfirmTestOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    const created = placeTestOrder(note);
    router.push(`/payment-status?orderId=${encodeURIComponent(created.orderId)}&mode=sandbox`);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <div className="flex items-start gap-3 rounded-2xl border border-[var(--nb-warning)] bg-[var(--nb-surface)] p-4 text-xs">
        <AlertTriangle className="h-5 w-5 shrink-0 text-[var(--nb-warning)]" />
        <div>
          <p className="font-bold text-[var(--nb-text)]">SANDBOX TEST MODE — NO REAL MONEY CHARGED</p>
          <p className="mt-0.5 text-[var(--nb-text-secondary)]">
            Live UPI/Card checkout via Razorpay/Cashfree activates only after merchant KYC verification, written LPU permission, and operator approval.
          </p>
        </div>
      </div>

      <h1 className="font-display text-2xl sm:text-3xl font-extrabold">Transparent Checkout</h1>

      <form onSubmit={handleConfirmTestOrder} className="grid gap-6 md:grid-cols-12">
        <div className="md:col-span-7 space-y-4">
          <section className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-5 space-y-2">
            <h2 className="font-display text-base font-bold">1. Approved Handover Point</h2>
            <p className="text-sm font-semibold">{selectedHostel.hostelName} — {selectedHostel.locationLabel}</p>
            <p className="text-xs text-[var(--nb-text-secondary)]">{selectedHostel.handoverInstructions}</p>
            <p className="text-xs text-[var(--nb-primary-link)] font-semibold">
              Estimated delivery window: {selectedHostel.estimatedMinutesMin}–{selectedHostel.estimatedMinutesMax} mins
            </p>
            <Link href="/account/locations" className="inline-block text-xs underline text-[var(--nb-text-muted)]">Change location</Link>
          </section>

          <section className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-5 space-y-3">
            <h2 className="font-display text-base font-bold">2. Order Items ({cartItems.length})</h2>
            <ul className="divide-y divide-[var(--nb-border)] text-sm">
              {cartItems.map((i, idx) => (
                <li key={`${i.variantId}-${idx}`} className="flex justify-between py-2">
                  <div>
                    <p>{i.quantity} × {i.title}</p>
                    {i.customizations && Object.keys(i.customizations).length > 0 && (
                      <p className="text-[11px] text-[var(--nb-text-muted)]">
                        {Object.entries(i.customizations).map(([k, v]) => `${k}: ${v}`).join(' · ')}
                      </p>
                    )}
                  </div>
                  <span className="font-bold">{formatInrPaise(i.unitPricePaise * i.quantity)}</span>
                </li>
              ))}
            </ul>
            <div>
              <label className="block text-xs font-semibold text-[var(--nb-text-muted)] mb-1" htmlFor="order-note">
                Optional handover note (no sensitive personal info)
              </label>
              <input
                id="order-note"
                maxLength={240}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g., Call on arrival at BH13 gate"
                className="w-full rounded-xl border border-[var(--nb-border)] bg-[var(--nb-bg)] px-3 py-2 text-sm"
              />
            </div>
          </section>

          <section className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-5 space-y-2">
            <h2 className="font-display text-sm font-bold flex items-center gap-1.5">
              <Tag className="h-4 w-4 text-[var(--nb-primary)]" /> Apply Coupon (Single Coupon Policy)
            </h2>
            <div className="flex gap-2">
              <input
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Try WELCOME20 or STUDY50"
                aria-label="Coupon code"
                className="flex-1 rounded-xl border border-[var(--nb-border)] bg-[var(--nb-bg)] px-3 py-2 text-sm uppercase"
              />
              {appliedCoupon ? (
                <NbButton type="button" variant="secondary" onClick={removeCouponCode}>Remove ({appliedCoupon})</NbButton>
              ) : (
                <NbButton type="button" variant="secondary" onClick={handleApplyCoupon}>Apply</NbButton>
              )}
            </div>
            {couponFeedback && <p className="text-xs text-[var(--nb-text-secondary)]">{couponFeedback}</p>}
          </section>
        </div>

        <aside className="md:col-span-5 rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-5 space-y-3 h-fit">
          <h2 className="font-display text-lg font-extrabold">Payable Breakdown</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span>Product Subtotal</span><span>{formatInrPaise(pricing.subtotalPaise)}</span></div>
            <div className="flex justify-between text-[var(--nb-success)]"><span>Discounts</span><span>−{formatInrPaise(pricing.discountPaise)}</span></div>
            <div className="flex justify-between"><span>Taxes (GST / Sec 9(5))</span><span>{formatInrPaise(pricing.taxPaise)}</span></div>
            <div className="flex justify-between"><span>Delivery Fee</span><span>{formatInrPaise(pricing.deliveryFeePaise)}</span></div>
            <div className="flex justify-between border-t border-[var(--nb-border)] pt-3 text-lg font-extrabold">
              <span>Final Payable</span><span>{formatInrPaise(pricing.totalPayablePaise)}</span>
            </div>
          </div>
          <NbButton type="submit" size="lg" className="w-full" disabled={submitting}>
            <Lock className="h-4 w-4" />
            {submitting ? 'Processing...' : 'Complete Sandbox Test Order'}
          </NbButton>
          <p className="flex items-center gap-1.5 text-[11px] text-[var(--nb-text-muted)]">
            <CheckCircle2 className="h-3.5 w-3.5 text-[var(--nb-success)]" />
            Hosted SAQ A payment boundary — card/UPI PIN never enters NIGHTBITE servers.
          </p>
        </aside>
      </form>
    </div>
  );
}
