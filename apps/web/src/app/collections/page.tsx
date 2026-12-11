import React from 'react';
import { CatalogGridView } from '@/components/CatalogGridView';
import { SYNTHETIC_DEMO_CATALOG } from '@/data/catalog';

export default function CollectionsPage() {
  return <CatalogGridView title="Study-Session & Campus Collections" products={SYNTHETIC_DEMO_CATALOG} />;
}
