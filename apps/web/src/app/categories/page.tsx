import React from 'react';
import Link from 'next/link';
import { CATEGORIES } from '@/data/catalog';

export default function CategoriesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-6">
      <h1 className="font-display text-2xl sm:text-3xl font-extrabold">All Categories</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.map((c) => (
          <Link
            key={c.slug}
            href={`/categories/${c.slug}`}
            className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-6 hover:border-[var(--nb-primary)]"
          >
            <span className="rounded-md bg-[var(--nb-accent)] px-2.5 py-0.5 text-xs font-bold text-[var(--nb-on-accent)]">
              {c.badge}
            </span>
            <h2 className="mt-3 font-display text-lg font-bold">{c.name}</h2>
          </Link>
        ))}
      </div>
    </div>
  );
}
