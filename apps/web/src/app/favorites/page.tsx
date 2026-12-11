'use client';

import React from 'react';
import { CatalogGridView } from '@/components/CatalogGridView';
import { useStore } from '@/components/StoreContext';
import { SYNTHETIC_DEMO_CATALOG } from '@/data/catalog';

export default function FavoritesPage() {
  const { favorites } = useStore();
  const list = SYNTHETIC_DEMO_CATALOG.filter((p) => favorites.includes(p.id));
  return <CatalogGridView title="Saved Favorites" products={list} />;
}
