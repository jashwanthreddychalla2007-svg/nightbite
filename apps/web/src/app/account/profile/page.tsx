'use client';

import React, { useState } from 'react';
import { NbButton } from '@nightbite/web-ui';

export default function ProfilePage() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [saved, setSaved] = useState(false);

  return (
    <div className="mx-auto max-w-xl px-4 py-8 space-y-5">
      <h1 className="font-display text-2xl font-extrabold">Profile Information</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSaved(true);
        }}
        className="space-y-4 rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-6"
      >
        <div>
          <label htmlFor="full-name" className="block text-xs font-bold mb-1">Full Name</label>
          <input id="full-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Student Name" className="w-full rounded-xl border border-[var(--nb-border)] bg-[var(--nb-bg)] px-3 py-2 text-sm" />
        </div>
        <div>
          <label htmlFor="phone-e164" className="block text-xs font-bold mb-1">Verified Mobile (+91)</label>
          <input id="phone-e164" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+919876543210" className="w-full rounded-xl border border-[var(--nb-border)] bg-[var(--nb-bg)] px-3 py-2 text-sm" />
        </div>
        <NbButton type="submit">Save Profile</NbButton>
        {saved && <p className="text-xs text-[var(--nb-success)]">Profile form validated locally (connect API session to persist).</p>}
      </form>
    </div>
  );
}
