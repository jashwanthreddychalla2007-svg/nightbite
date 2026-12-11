'use client';

import React from 'react';
import { PILOT_CAMPUS, PILOT_HOSTELS } from '@/data/catalog';
import { useStore } from '@/components/StoreContext';

export default function SavedLocationsPage() {
  const { selectedHostel, setSelectedHostel } = useStore();
  return (
    <div className="mx-auto max-w-2xl px-4 py-8 space-y-5">
      <h1 className="font-display text-2xl font-extrabold">Approved Campus &amp; Hostel Locations</h1>
      <p className="text-xs text-[var(--nb-text-secondary)]">
        Manual selection only. NIGHTBITE does not require GPS permission or collect background customer location.
      </p>
      <div className="space-y-3">
        {PILOT_HOSTELS.map((h) => {
          const active = selectedHostel.hostelId === h.hostelId;
          return (
            <button
              key={h.hostelId}
              type="button"
              onClick={() => setSelectedHostel(h)}
              className={`w-full text-left rounded-2xl border p-5 cursor-pointer ${
                active ? 'border-[var(--nb-primary)] bg-[var(--nb-surface)]' : 'border-[var(--nb-border)] bg-[var(--nb-bg-elevated)]'
              }`}
            >
              <p className="font-display font-bold">{PILOT_CAMPUS.campusName} · {h.hostelName}</p>
              <p className="mt-1 text-xs text-[var(--nb-text-secondary)]">{h.locationLabel}</p>
              <p className="mt-1 text-xs text-[var(--nb-text-muted)]">{h.handoverInstructions}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
