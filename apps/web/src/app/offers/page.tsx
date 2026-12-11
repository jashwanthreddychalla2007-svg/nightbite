import React from 'react';
import { CatalogGridView } from '@/components/CatalogGridView';
import { SYNTHETIC_DEMO_CATALOG } from '@/data/catalog';

export default function OffersPage() {
  const discounted = SYNTHETIC_DEMO_CATALOG.filter(
    (p) => p.disclosure.sellingPricePaise < p.disclosure.prior30dLowestPaise,
  );
  return (
    <CatalogGridView
      title="Verified Offers & Prior-Price Reductions"
      subtitle="Discounts shown strictly against the lowest 30-day prior price."
      products={discounted}
    />
  );
}
