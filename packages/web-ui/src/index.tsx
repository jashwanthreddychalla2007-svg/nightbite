'use client';

import React from 'react';
import type { CatalogProductView, ThemeMode } from '@nightbite/domain-types';
import { computeCompliantDiscountBadge } from '@nightbite/business-rules';
import { formatInrPaise } from '@nightbite/localization';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export function NbButton({ variant = 'primary', size = 'md', className = '', children, ...props }: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-transform active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--nb-focus-ring)] disabled:opacity-50 disabled:pointer-events-none cursor-pointer';
  const variants = {
    primary: 'bg-[var(--nb-primary)] text-[var(--nb-on-primary)] hover:brightness-105',
    secondary: 'bg-[var(--nb-surface)] text-[var(--nb-text)] border border-[var(--nb-border)] hover:bg-[var(--nb-surface-hover)]',
    ghost: 'bg-transparent text-[var(--nb-text)] hover:bg-[var(--nb-surface)]',
    danger: 'bg-[var(--nb-danger)] text-white hover:brightness-105',
  };
  const sizes = {
    sm: 'min-h-[36px] px-3 text-xs',
    md: 'min-h-[44px] px-4 text-sm',
    lg: 'min-h-[48px] px-6 text-base',
  };
  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function NbThemeSwitcher({
  theme,
  onChange,
}: {
  theme: ThemeMode;
  onChange: (next: ThemeMode) => void;
}) {
  const options: Array<{ id: ThemeMode; label: string }> = [
    { id: 'midnight', label: 'Midnight' },
    { id: 'modern', label: 'Modern' },
    { id: 'system', label: 'System' },
  ];
  return (
    <div
      role="group"
      aria-label="Appearance theme"
      className="inline-flex rounded-xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-1"
    >
      {options.map((opt) => {
        const active = theme === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.id)}
            className={`min-h-[34px] rounded-lg px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
              active
                ? 'bg-[var(--nb-primary)] text-[var(--nb-on-primary)]'
                : 'text-[var(--nb-text-secondary)] hover:text-[var(--nb-text)]'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function NbProductCard({
  product,
  quantityInCart,
  onAdd,
  onDecrement,
  href,
}: {
  product: CatalogProductView;
  quantityInCart: number;
  onAdd: (product: CatalogProductView) => void;
  onDecrement: (variantId: string) => void;
  href: string;
}) {
  const discount = computeCompliantDiscountBadge(
    product.disclosure.sellingPricePaise,
    product.disclosure.prior30dLowestPaise,
  );
  const isFresh = product.fulfillmentSource === 'CANTEEN_FRESH';

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-3.5 transition-colors hover:border-[var(--nb-primary)]">
      <div>
        <a href={href} className="block focus-visible:outline-2 focus-visible:outline-[var(--nb-focus-ring)] rounded-xl">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[var(--nb-bg-elevated)] p-3 flex items-center justify-center">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-105"
              loading="lazy"
            />
            <span className="absolute left-2 top-2 rounded-md border border-[var(--nb-border)] bg-[var(--nb-bg)]/90 px-2 py-0.5 text-[11px] font-semibold text-[var(--nb-text)]">
              {isFresh ? `Fresh · ~${product.prepTimeMinutes}m` : 'Ready Stock'}
            </span>
            {product.isSponsored && (
              <span className="absolute right-2 top-2 rounded-md bg-[var(--nb-accent)] px-2 py-0.5 text-[10px] font-bold text-[var(--nb-on-accent)]">
                Sponsored
              </span>
            )}
          </div>
        </a>

        <div className="mt-3 flex items-center gap-2 text-xs text-[var(--nb-text-muted)]">
          <span
            aria-label={`Dietary classification: ${product.dietaryType}`}
            className="inline-flex items-center gap-1 font-semibold text-[var(--nb-veg)]"
          >
            <span className="inline-block h-2.5 w-2.5 rounded-xs border border-current bg-current" aria-hidden="true" />
            {product.dietaryType}
          </span>
          <span aria-hidden="true">·</span>
          <span>{product.disclosure.packQuantity}</span>
        </div>

        <a href={href} className="mt-1 block">
          <h3 className="line-clamp-2 text-sm font-bold text-[var(--nb-text)] group-hover:text-[var(--nb-primary-link)]">
            {product.name}
          </h3>
        </a>

        <p className="mt-0.5 text-xs text-[var(--nb-text-muted)]">
          {product.sellerDisplayName} · {product.disclosure.unitPriceDisplay}
        </p>
      </div>

      <div className="mt-3 flex items-end justify-between gap-2 pt-2 border-t border-[var(--nb-border)]/70">
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-base font-extrabold text-[var(--nb-text)]">
              {formatInrPaise(product.disclosure.sellingPricePaise)}
            </span>
            {discount.hasGenuineReduction && (
              <span className="text-xs line-through text-[var(--nb-text-muted)]">
                {formatInrPaise(discount.referencePriorPricePaise)}
              </span>
            )}
          </div>
          {discount.hasGenuineReduction && (
            <span className="text-[11px] font-semibold text-[var(--nb-success)]">
              Save {formatInrPaise(discount.savingsPaise)} ({discount.percentOff}% off 30d low)
            </span>
          )}
        </div>

        {quantityInCart === 0 ? (
          <NbButton size="sm" onClick={() => onAdd(product)} disabled={!product.inStock}>
            {product.inStock ? 'Add' : 'Out'}
          </NbButton>
        ) : (
          <div className="inline-flex items-center rounded-xl border border-[var(--nb-primary)] bg-[var(--nb-bg)]">
            <button
              type="button"
              aria-label={`Decrease quantity of ${product.name}`}
              onClick={() => onDecrement(product.variantId)}
              className="min-h-[36px] min-w-[34px] text-sm font-bold text-[var(--nb-text)] hover:text-[var(--nb-primary-link)] cursor-pointer"
            >
              −
            </button>
            <span className="px-2 text-xs font-extrabold text-[var(--nb-text)]" aria-live="polite">
              {quantityInCart}
            </span>
            <button
              type="button"
              aria-label={`Increase quantity of ${product.name}`}
              onClick={() => onAdd(product)}
              className="min-h-[36px] min-w-[34px] text-sm font-bold text-[var(--nb-text)] hover:text-[var(--nb-primary-link)] cursor-pointer"
            >
              +
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

export function NbSkeletonCard() {
  return (
    <div className="animate-pulse rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-3.5" aria-hidden="true">
      <div className="aspect-[4/3] w-full rounded-xl bg-[var(--nb-bg-elevated)]" />
      <div className="mt-3 h-3 w-1/3 rounded bg-[var(--nb-bg-elevated)]" />
      <div className="mt-2 h-4 w-3/4 rounded bg-[var(--nb-bg-elevated)]" />
      <div className="mt-4 h-9 w-full rounded-xl bg-[var(--nb-bg-elevated)]" />
    </div>
  );
}
