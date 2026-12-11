import React from 'react';
import { CatalogGridView } from '@/components/CatalogGridView';
import { CATEGORIES, SYNTHETIC_DEMO_CATALOG } from '@/data/catalog';

export default async function CategoryDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = CATEGORIES.find((c) => c.slug === slug);
  const products = SYNTHETIC_DEMO_CATALOG.filter((p) => p.categorySlug === slug);

  return (
    <CatalogGridView
      title={category?.name ?? 'Category'}
      subtitle="Available for selected LPU BH13 service zone."
      products={products.length > 0 ? products : SYNTHETIC_DEMO_CATALOG}
    />
  );
}
