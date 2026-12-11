import React from 'react';
import { CatalogGridView } from '@/components/CatalogGridView';
import { SYNTHETIC_DEMO_CATALOG } from '@/data/catalog';

export default function BrowsePage() {
  return (
    <CatalogGridView
      title="Browse All Campus Cravings"
      subtitle="Unified catalogue combining NIGHTBITE-owned snacks and freshly prepared canteen meals."
      products={SYNTHETIC_DEMO_CATALOG}
    />
  );
}
