import React from 'react';
import { CatalogGridView } from '@/components/CatalogGridView';
import { SYNTHETIC_DEMO_CATALOG } from '@/data/catalog';

export default function CombosPage() {
  return (
    <CatalogGridView
      title="Study-Session Combos"
      subtitle="Pair ready-stock snacks and beverages with a fresh canteen meal in one cart."
      products={SYNTHETIC_DEMO_CATALOG}
    />
  );
}
