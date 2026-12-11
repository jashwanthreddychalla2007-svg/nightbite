'use client';

import React from 'react';
import Link from 'next/link';
import { NbButton } from '@nightbite/web-ui';
import { formatInrPaise } from '@nightbite/localization';
import { useStore } from '@/components/StoreContext';
import { SYNTHETIC_DEMO_CATALOG } from '@/data/catalog';

export default function CartPage() {
  const { cartItems, pricing, selectedHostel, addToCart, decrementFromCart } = useStore();
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <h1 className="font-display text-2xl font-extrabold">Shopping Cart</h1>
      {cartItems.length === 0 ? (
        <div className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-8 text-center space-y-3">
          <p className="font-bold">Your cart is empty.</p>
          <Link href="/browse"><NbButton>Browse Catalogue</NbButton></Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          <div className="md:col-span-2 space-y-3">
            {cartItems.map((item) => (
              <div key={item.variantId} className="flex items-center justify-between rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-4">
                <div>
                  <p className="font-bold text-sm">{item.title}</p>
                  <p className="text-xs text-[var(--nb-text-muted)]">
                    {item.fulfillmentSource === 'CANTEEN_FRESH' ? 'Fresh Canteen' : 'NIGHTBITE Stock'} · {formatInrPaise(item.unitPricePaise)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <NbButton size="sm" variant="secondary" onClick={() => decrementFromCart(item.variantId)}>−</NbButton>
                  <span className="text-sm font-bold">{item.quantity}</span>
                  <NbButton
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      const found = SYNTHETIC_DEMO_CATALOG.find((p) => p.variantId === item.variantId);
                      if (found) addToCart(found);
                    }}
                  >
                    +
                  </NbButton>
                </div>
              </div>
            ))}
          </div>
          {pricing && (
            <div className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-5 space-y-2 text-sm h-fit">
              <h2 className="font-display font-bold text-base">Summary</h2>
              <div className="flex justify-between"><span>Subtotal</span><span>{formatInrPaise(pricing.subtotalPaise)}</span></div>
              <div className="flex justify-between"><span>Tax (Extracted/Sec 9(5))</span><span>{formatInrPaise(pricing.taxPaise)}</span></div>
              <div className="flex justify-between"><span>Delivery ({selectedHostel.hostelCode})</span><span>{formatInrPaise(pricing.deliveryFeePaise)}</span></div>
              <div className="flex justify-between font-extrabold text-base pt-2 border-t border-[var(--nb-border)]">
                <span>Total</span><span>{formatInrPaise(pricing.totalPayablePaise)}</span>
              </div>
              <Link href="/checkout" className="block pt-2"><NbButton className="w-full">Proceed to Checkout</NbButton></Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
