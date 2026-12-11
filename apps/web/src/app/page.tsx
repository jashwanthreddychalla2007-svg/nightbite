'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Clock, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { NbButton, NbProductCard } from '@nightbite/web-ui';
import { formatInrPaise } from '@nightbite/localization';
import { CATEGORIES, PILOT_CAMPUS, SYNTHETIC_DEMO_CATALOG } from '@/data/catalog';
import { useStore } from '@/components/StoreContext';

export default function HomePage() {
  const { cartItems, addToCart, decrementFromCart, selectedHostel, favorites, orders } = useStore();

  const qtyOf = (variantId: string) => cartItems.find((i) => i.variantId === variantId)?.quantity ?? 0;

  const packagedSnacks = SYNTHETIC_DEMO_CATALOG.filter((p) => p.fulfillmentSource === 'NIGHTBITE_STOCK');
  const freshMeals = SYNTHETIC_DEMO_CATALOG.filter((p) => p.fulfillmentSource === 'CANTEEN_FRESH');
  const budgetItems = SYNTHETIC_DEMO_CATALOG.filter((p) => p.disclosure.sellingPricePaise <= 8500);
  const favoriteItems = SYNTHETIC_DEMO_CATALOG.filter((p) => favorites.includes(p.id));

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-6">
      {/* 7. Compact Cinematic Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-6 sm:p-10">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--nb-accent)] px-3 py-1 text-xs font-bold text-[var(--nb-on-accent)]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {PILOT_CAMPUS.campusCode} · {selectedHostel.hostelCode} · {PILOT_CAMPUS.operatingWindowIst}
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Every Craving. <span className="text-[var(--nb-primary)]">One Place.</span>
            </h1>
            <p className="max-w-xl text-sm sm:text-base text-[var(--nb-text-secondary)]">
              Combine chilled beverages, kettle chips, and late-night noodles from NIGHTBITE stock with freshly grilled
              canteen wraps in a single unified cart and one OTP-verified handover at {selectedHostel.locationLabel}.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link href="/browse">
                <NbButton size="lg">
                  Explore Catalogue <ArrowRight className="h-4 w-4" />
                </NbButton>
              </Link>
              <Link href="/fresh-meals">
                <NbButton variant="secondary" size="lg">
                  Fresh Canteen Meals
                </NbButton>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3">
            {SYNTHETIC_DEMO_CATALOG.slice(0, 4).map((item) => (
              <Link
                key={item.id}
                href={`/products/${item.slug}`}
                className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-bg-elevated)] p-3 text-center hover:border-[var(--nb-primary)]"
              >
                <img src={item.imageUrl} alt={item.name} className="mx-auto h-20 w-24 object-contain" />
                <p className="mt-2 truncate text-xs font-bold">{item.name}</p>
                <p className="text-xs font-extrabold text-[var(--nb-primary-link)]">
                  {formatInrPaise(item.disclosure.sellingPricePaise)}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Shop by Category */}
      <section aria-labelledby="cat-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 id="cat-heading" className="font-display text-xl font-extrabold">Shop by Category</h2>
          <Link href="/categories" className="text-xs font-bold text-[var(--nb-primary-link)] hover:underline">
            View All Categories →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.slug}
              href={`/categories/${cat.slug}`}
              className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-4 hover:border-[var(--nb-primary)] transition-colors"
            >
              <span className="inline-block rounded-md bg-[var(--nb-accent)] px-2 py-0.5 text-[10px] font-bold text-[var(--nb-on-accent)]">
                {cat.badge}
              </span>
              <p className="mt-2 font-display text-sm font-bold">{cat.name}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 9 & 10. Popular & Campus Demo Catalogue */}
      <section aria-labelledby="popular-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 id="popular-heading" className="font-display text-xl font-extrabold">Campus Essentials (Demo Catalogue)</h2>
            <p className="text-xs text-[var(--nb-text-muted)]">
              Transparent MRP, 30-day lowest prior price, and unit-price disclosures per Legal Metrology rules.
            </p>
          </div>
          <Link href="/browse" className="text-xs font-bold text-[var(--nb-primary-link)] hover:underline">Browse All →</Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SYNTHETIC_DEMO_CATALOG.map((product) => (
            <NbProductCard
              key={product.variantId}
              product={product}
              quantityInCart={qtyOf(product.variantId)}
              onAdd={addToCart}
              onDecrement={decrementFromCart}
              href={`/products/${product.slug}`}
            />
          ))}
        </div>
      </section>

      {/* 11. Freshly Prepared Meals */}
      <section aria-labelledby="fresh-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 id="fresh-heading" className="font-display text-xl font-extrabold">Freshly Prepared Canteen Meals</h2>
          <Link href="/fresh-meals" className="text-xs font-bold text-[var(--nb-primary-link)] hover:underline">All Fresh Meals →</Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {freshMeals.map((product) => (
            <NbProductCard
              key={product.variantId}
              product={product}
              quantityInCart={qtyOf(product.variantId)}
              onAdd={addToCart}
              onDecrement={decrementFromCart}
              href={`/products/${product.slug}`}
            />
          ))}
        </div>
      </section>

      {/* 12, 13 & 14. Student Budget & Study Combos */}
      <section aria-labelledby="budget-heading" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 id="budget-heading" className="font-display text-xl font-extrabold">Under ₹85 · Student-Budget Snacks</h2>
          <Link href="/combos" className="text-xs font-bold text-[var(--nb-primary-link)] hover:underline">Study Combos →</Link>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {budgetItems.map((product) => (
            <NbProductCard
              key={product.variantId}
              product={product}
              quantityInCart={qtyOf(product.variantId)}
              onAdd={addToCart}
              onDecrement={decrementFromCart}
              href={`/products/${product.slug}`}
            />
          ))}
        </div>
      </section>

      {/* 15, 16 & 17. Favorites & Quick Reorder */}
      {(favoriteItems.length > 0 || orders.length > 0) && (
        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-5">
            <h2 className="font-display text-lg font-extrabold">Your Favorites</h2>
            <div className="mt-3 space-y-2">
              {favoriteItems.map((f) => (
                <div key={f.id} className="flex items-center justify-between text-sm">
                  <Link href={`/products/${f.slug}`} className="hover:underline font-medium">{f.name}</Link>
                  <NbButton size="sm" onClick={() => addToCart(f)}>Add · {formatInrPaise(f.disclosure.sellingPricePaise)}</NbButton>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-5">
            <h2 className="font-display text-lg font-extrabold">Quick Reorder</h2>
            {orders.length === 0 ? (
              <p className="mt-2 text-xs text-[var(--nb-text-muted)]">Your test-mode and live orders will appear here for one-tap reorder.</p>
            ) : (
              <div className="mt-3 space-y-2 text-sm">
                {orders.slice(0, 2).map((o) => (
                  <div key={o.orderId} className="flex items-center justify-between">
                    <span>{o.orderNumber} · {o.status}</span>
                    <Link href={`/orders/${o.orderId}`} className="font-bold text-[var(--nb-primary-link)] hover:underline">View</Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 18 & 19. Service Info & Support */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-5">
          <Clock className="h-5 w-5 text-[var(--nb-primary)]" />
          <h3 className="mt-2 font-display text-sm font-bold">Evening Pilot Window</h3>
          <p className="mt-1 text-xs text-[var(--nb-text-secondary)]">Proposed 6:30 PM – 10:30 PM IST at LPU BH13 Gate, pending written university authorization.</p>
        </div>
        <div className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-5">
          <Truck className="h-5 w-5 text-[var(--nb-primary)]" />
          <h3 className="mt-2 font-display text-sm font-bold">OTP-Verified Handover</h3>
          <p className="mt-1 text-xs text-[var(--nb-text-secondary)]">No forced GPS tracking. Collect at your approved hostel handover counter using a 6-digit OTP.</p>
        </div>
        <div className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-5">
          <ShieldCheck className="h-5 w-5 text-[var(--nb-primary)]" />
          <h3 className="mt-2 font-display text-sm font-bold">48h Grievance SLA</h3>
          <p className="mt-1 text-xs text-[var(--nb-text-secondary)]">Structured ticket support for refunds, quality, and DPDP privacy requests.</p>
        </div>
      </section>
    </div>
  );
}
