'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { MapPin, Search, ShoppingBag, User, Home, Grid, Package, X, Trash2 } from 'lucide-react';
import { NbButton, NbThemeSwitcher } from '@nightbite/web-ui';
import { formatInrPaise, t } from '@nightbite/localization';
import { useStore } from './StoreContext';
import { CATEGORIES, PILOT_CAMPUS, PILOT_HOSTELS, SYNTHETIC_DEMO_CATALOG } from '@/data/catalog';

export function Shell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const {
    theme,
    setTheme,
    locale,
    selectedHostel,
    setSelectedHostel,
    cartItems,
    pricing,
    cartOpen,
    setCartOpen,
    decrementFromCart,
    addToCart,
    toast,
    dismissToast,
  } = useStore();

  const [query, setQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const totalQty = cartItems.reduce((s, i) => s + i.quantity, 0);

  const suggestions = query.trim().length > 0
    ? SYNTHETIC_DEMO_CATALOG.filter((p) =>
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.categoryName.toLowerCase().includes(query.toLowerCase()),
      ).slice(0, 5)
    : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    router.push(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--nb-bg)] text-[var(--nb-text)]">
      {/* 1. Service Availability Announcement */}
      <div className="border-b border-[var(--nb-border)] bg-[var(--nb-surface)] px-4 py-1.5 text-center text-xs text-[var(--nb-text-secondary)]">
        <span className="font-semibold text-[var(--nb-primary-link)]">PILOT PREVIEW · </span>
        {t(locale, 'pilotNotice')}
      </div>

      {/* 2. Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--nb-border)] bg-[var(--nb-bg)]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-4">
            <Link href="/" className="flex items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-[var(--nb-focus-ring)] rounded-lg">
              <img src="/images/brand/nightbite-logo-compact.svg" alt="NIGHTBITE logo" className="h-9 w-9 rounded-lg" />
              <div className="leading-none">
                <span className="font-display text-lg font-extrabold tracking-tight text-[var(--nb-text)]">
                  NIGHT<span className="text-[var(--nb-primary)]">BITE</span>
                </span>
                <span className="block text-[10px] font-semibold tracking-widest text-[var(--nb-text-muted)]">
                  EVERY CRAVING. ONE PLACE.
                </span>
              </div>
            </Link>

            {/* 3. Manual Campus & Hostel Selector (No mandatory GPS) */}
            <label className="hidden md:flex items-center gap-2 rounded-xl border border-[var(--nb-border)] bg-[var(--nb-surface)] px-3 py-1.5 text-xs">
              <MapPin className="h-4 w-4 text-[var(--nb-primary)]" aria-hidden="true" />
              <span className="sr-only">Select hostel handover location</span>
              <select
                value={selectedHostel.hostelId}
                onChange={(e) => {
                  const found = PILOT_HOSTELS.find((h) => h.hostelId === e.target.value);
                  if (found) setSelectedHostel(found);
                }}
                className="bg-transparent font-semibold text-[var(--nb-text)] focus:outline-none cursor-pointer"
                aria-label="Hostel delivery point"
              >
                {PILOT_HOSTELS.map((h) => (
                  <option key={h.hostelId} value={h.hostelId} className="bg-[var(--nb-bg)] text-[var(--nb-text)]">
                    {PILOT_CAMPUS.campusCode} · {h.hostelCode} Gate
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* 4. Intelligent Search Bar with Explicit Submit Button (Baymard compliance) */}
          <form onSubmit={handleSearchSubmit} className="relative order-last w-full md:order-none md:max-w-md lg:max-w-lg flex-1">
            <div className="flex items-center rounded-xl border border-[var(--nb-border)] bg-[var(--nb-surface)] focus-within:border-[var(--nb-primary)]">
              <Search className="ml-3 h-4 w-4 text-[var(--nb-text-muted)]" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t(locale, 'searchPlaceholder')}
                aria-label="Search snacks, beverages, and fresh canteen meals"
                className="w-full bg-transparent px-3 py-2.5 text-sm text-[var(--nb-text)] placeholder:text-[var(--nb-text-muted)] focus:outline-none"
              />
              <button
                type="submit"
                className="mr-1.5 min-h-[34px] rounded-lg bg-[var(--nb-primary)] px-3 text-xs font-bold text-[var(--nb-on-primary)] cursor-pointer"
              >
                {t(locale, 'searchSubmit')}
              </button>
            </div>
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1.5 rounded-xl border border-[var(--nb-border)] bg-[var(--nb-bg-elevated)] p-2 shadow-xl z-50">
                {suggestions.map((s) => (
                  <Link
                    key={s.id}
                    href={`/products/${s.slug}`}
                    className="flex items-center justify-between rounded-lg px-3 py-2 text-sm hover:bg-[var(--nb-surface)]"
                  >
                    <span>{s.name}</span>
                    <span className="text-xs font-bold text-[var(--nb-primary-link)]">
                      {formatInrPaise(s.disclosure.sellingPricePaise)}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </form>

          {/* 5. Theme Switcher, Account & Cart */}
          <div className="flex items-center gap-2">
            <div className="hidden sm:block">
              <NbThemeSwitcher theme={theme} onChange={setTheme} />
            </div>
            <Link
              href="/account"
              aria-label="Account and settings"
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[var(--nb-border)] bg-[var(--nb-surface)] px-3 text-xs font-semibold hover:bg-[var(--nb-surface-hover)]"
            >
              <User className="h-4 w-4" aria-hidden="true" />
              <span className="hidden lg:inline">Account</span>
            </Link>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Open cart with ${totalQty} items`}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[var(--nb-primary)] px-3.5 text-xs font-extrabold text-[var(--nb-on-primary)] cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden="true" />
              <span>{totalQty}</span>
              {pricing && <span className="hidden sm:inline">· {formatInrPaise(pricing.totalPayablePaise)}</span>}
            </button>
          </div>
        </div>

        {/* 6. Horizontal Category Bar */}
        <nav aria-label="Product categories" className="border-t border-[var(--nb-border)]/70 bg-[var(--nb-bg-elevated)]">
          <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-2 text-xs">
            <Link href="/browse" className="shrink-0 rounded-lg bg-[var(--nb-surface)] px-3 py-1.5 font-semibold hover:text-[var(--nb-primary-link)]">
              View All
            </Link>
            {CATEGORIES.map((c) => (
              <Link
                key={c.slug}
                href={`/categories/${c.slug}`}
                className="shrink-0 rounded-lg px-3 py-1.5 font-medium text-[var(--nb-text-secondary)] hover:bg-[var(--nb-surface)] hover:text-[var(--nb-text)]"
              >
                {c.name}
              </Link>
            ))}
            <Link href="/offers" className="shrink-0 rounded-lg px-3 py-1.5 font-semibold text-[var(--nb-primary-link)] hover:bg-[var(--nb-surface)]">
              Offers
            </Link>
          </div>
        </nav>
      </header>

      <main className="flex-1 pb-24 md:pb-12">{children}</main>

      {/* Mobile Sticky Cart Summary & Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 z-40 md:hidden border-t border-[var(--nb-border)] bg-[var(--nb-bg)]/95 backdrop-blur-md">
        {totalQty > 0 && pricing && (
          <div className="flex items-center justify-between bg-[var(--nb-primary)] px-4 py-2 text-xs font-extrabold text-[var(--nb-on-primary)]">
            <span>{totalQty} items · {formatInrPaise(pricing.totalPayablePaise)}</span>
            <Link href="/checkout" className="underline">Proceed to Checkout →</Link>
          </div>
        )}
        <nav aria-label="Mobile bottom navigation" className="grid grid-cols-5 text-[11px] font-semibold">
          <Link href="/" className="flex flex-col items-center py-2 text-[var(--nb-text-secondary)]"><Home className="h-4 w-4 mb-0.5" />Home</Link>
          <Link href="/browse" className="flex flex-col items-center py-2 text-[var(--nb-text-secondary)]"><Grid className="h-4 w-4 mb-0.5" />Browse</Link>
          <Link href="/search" className="flex flex-col items-center py-2 text-[var(--nb-text-secondary)]"><Search className="h-4 w-4 mb-0.5" />Search</Link>
          <Link href="/orders" className="flex flex-col items-center py-2 text-[var(--nb-text-secondary)]"><Package className="h-4 w-4 mb-0.5" />Orders</Link>
          <Link href="/account" className="flex flex-col items-center py-2 text-[var(--nb-text-secondary)]"><User className="h-4 w-4 mb-0.5" />Account</Link>
        </nav>
      </div>

      {/* Cart Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60" role="dialog" aria-modal="true" aria-label="Shopping cart">
          <div className="flex h-full w-full max-w-md flex-col bg-[var(--nb-bg)] border-l border-[var(--nb-border)] p-5">
            <div className="flex items-center justify-between border-b border-[var(--nb-border)] pb-3">
              <h2 className="font-display text-lg font-extrabold">Your Unified Cart</h2>
              <button type="button" onClick={() => setCartOpen(false)} aria-label="Close cart" className="p-2 rounded-lg hover:bg-[var(--nb-surface)] cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-4 space-y-3">
              {cartItems.length === 0 ? (
                <p className="text-sm text-[var(--nb-text-muted)]">Your cart is empty. Add snacks or fresh canteen meals to begin.</p>
              ) : (
                cartItems.map((item) => (
                  <div key={item.variantId} className="flex items-center justify-between rounded-xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-3">
                    <div className="pr-3">
                      <p className="text-sm font-bold">{item.title}</p>
                      <p className="text-xs text-[var(--nb-text-muted)]">
                        {item.fulfillmentSource === 'CANTEEN_FRESH' ? 'Fresh Canteen' : 'NIGHTBITE Stock'} · {formatInrPaise(item.unitPricePaise)} × {item.quantity}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => decrementFromCart(item.variantId)}
                        aria-label={`Remove one ${item.title}`}
                        className="rounded-lg border border-[var(--nb-border)] px-2.5 py-1 text-xs font-bold cursor-pointer"
                      >
                        {item.quantity === 1 ? <Trash2 className="h-3.5 w-3.5" /> : '−'}
                      </button>
                      <span className="text-xs font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => {
                          const found = SYNTHETIC_DEMO_CATALOG.find((p) => p.variantId === item.variantId);
                          if (found) addToCart(found);
                        }}
                        aria-label={`Add one ${item.title}`}
                        className="rounded-lg border border-[var(--nb-border)] px-2.5 py-1 text-xs font-bold cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
            {pricing && (
              <div className="border-t border-[var(--nb-border)] pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-[var(--nb-text-secondary)]"><span>Subtotal</span><span>{formatInrPaise(pricing.subtotalPaise)}</span></div>
                <div className="flex justify-between text-[var(--nb-text-secondary)]"><span>GST (Extracted / Sec 9(5))</span><span>{formatInrPaise(pricing.taxPaise)}</span></div>
                <div className="flex justify-between text-[var(--nb-text-secondary)]"><span>Delivery Fee ({selectedHostel.hostelCode})</span><span>{formatInrPaise(pricing.deliveryFeePaise)}</span></div>
                <div className="flex justify-between font-extrabold text-base pt-2 border-t border-[var(--nb-border)]"><span>Total Payable</span><span>{formatInrPaise(pricing.totalPayablePaise)}</span></div>
                <Link href="/checkout" onClick={() => setCartOpen(false)} className="block pt-2">
                  <NbButton className="w-full" size="lg">Proceed to Checkout</NbButton>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {toast && (
        <div role="status" className="fixed bottom-20 right-4 z-50 flex items-center gap-3 rounded-xl border border-[var(--nb-primary)] bg-[var(--nb-surface)] px-4 py-2.5 text-xs font-semibold shadow-lg">
          <span>{toast}</span>
          <button type="button" onClick={dismissToast} aria-label="Dismiss notice" className="text-[var(--nb-text-muted)] cursor-pointer">✕</button>
        </div>
      )}

      {/* 20. Legal & Compliance Footer */}
      <footer className="border-t border-[var(--nb-border)] bg-[var(--nb-surface)] px-4 py-10 text-xs text-[var(--nb-text-secondary)]">
        <div className="mx-auto grid max-w-7xl gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="font-display text-base font-extrabold text-[var(--nb-text)]">NIGHTBITE</p>
            <p className="mt-1">EVERY CRAVING. ONE PLACE.</p>
            <p className="mt-3 text-[var(--nb-text-muted)]">
              Entity: [LEGAL_ENTITY_PENDING_INCORPORATION] · FSSAI Central: [FSSAI_PENDING] · GSTIN: [GSTIN_PENDING]
            </p>
          </div>
          <div className="space-y-1.5">
            <p className="font-bold text-[var(--nb-text)]">Marketplace</p>
            <Link href="/about" className="block hover:underline">About NIGHTBITE</Link>
            <Link href="/service-areas" className="block hover:underline">Service Areas (LPU Pilot)</Link>
            <Link href="/partner-registration" className="block hover:underline">Partner With Us</Link>
            <Link href="/support" className="block hover:underline">Customer Support &amp; Grievances</Link>
            <Link href="/faq" className="block hover:underline">FAQ</Link>
          </div>
          <div className="space-y-1.5">
            <p className="font-bold text-[var(--nb-text)]">Policies</p>
            <Link href="/privacy-policy" className="block hover:underline">Privacy Policy</Link>
            <Link href="/terms-and-conditions" className="block hover:underline">Terms &amp; Conditions</Link>
            <Link href="/refund-policy" className="block hover:underline">Refund Policy</Link>
            <Link href="/cancellation-policy" className="block hover:underline">Cancellation Policy</Link>
            <Link href="/delivery-policy" className="block hover:underline">Delivery Policy</Link>
            <Link href="/cookie-policy" className="block hover:underline">Cookie Policy</Link>
          </div>
          <div className="space-y-1.5">
            <p className="font-bold text-[var(--nb-text)]">Rights &amp; Accessibility</p>
            <Link href="/account-deletion" className="block hover:underline">External Account Deletion</Link>
            <Link href="/accessibility" className="block hover:underline">Accessibility Statement (WCAG 2.2 AA)</Link>
            <Link href="/contact" className="block hover:underline">Contact &amp; Grievance Officer</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
