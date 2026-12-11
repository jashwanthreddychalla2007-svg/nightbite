import React from 'react';
import { PILOT_CAMPUS, PILOT_HOSTELS } from '@/data/catalog';

export default function ServiceAreasPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 space-y-6">
      <h1 className="font-display text-3xl font-extrabold">Service Areas</h1>
      <div className="rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-6 space-y-3 text-sm">
        <p><strong>University:</strong> {PILOT_CAMPUS.universityName}</p>
        <p><strong>Permission Status:</strong> {PILOT_CAMPUS.writtenPermissionStatus} (Written university permission required before commercial activation)</p>
        <p><strong>Proposed Operating Hours:</strong> {PILOT_CAMPUS.operatingWindowIst}</p>
        <div className="pt-3 border-t border-[var(--nb-border)]">
          <p className="font-bold mb-2">Configured Pilot Handover Points:</p>
          {PILOT_HOSTELS.map((h) => (
            <div key={h.hostelId} className="rounded-xl bg-[var(--nb-bg)] p-3 text-xs">
              <p className="font-bold">{h.hostelName} — {h.locationLabel}</p>
              <p className="text-[var(--nb-text-muted)]">{h.handoverInstructions}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
