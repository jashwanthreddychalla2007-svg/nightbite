import React from 'react';
import { CatalogGridView } from '@/components/CatalogGridView';
import { SYNTHETIC_DEMO_CATALOG } from '@/data/catalog';

export default function FreshMealsPage() {
  const meals = SYNTHETIC_DEMO_CATALOG.filter((p) => p.fulfillmentSource === 'CANTEEN_FRESH');
  return (
    <CatalogGridView
      title="Freshly Prepared Canteen Meals"
      subtitle="Prepared fresh to order by approved campus canteen partners."
      products={meals}
    />
  );
}
