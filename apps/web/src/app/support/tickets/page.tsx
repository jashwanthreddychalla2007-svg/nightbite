'use client';

import React, { useState } from 'react';
import { NbButton } from '@nightbite/web-ui';

const CATEGORIES = [
  'DELAYED_ORDER',
  'MISSING_PRODUCT',
  'INCORRECT_PRODUCT',
  'DAMAGED_PRODUCT',
  'FOOD_QUALITY',
  'PAYMENTS',
  'REFUNDS',
  'DELIVERY',
  'ACCOUNT',
  'PRIVACY_REQUEST',
] as const;

export default function SupportTicketsPage() {
  const [tickets, setTickets] = useState<Array<{ id: string; category: string; subject: string; status: string }>>([]);
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTickets((prev) => [
      { id: `NB-TKT-${Date.now().toString().slice(-5)}`, category, subject, status: 'OPEN (48h Ack SLA)' },
      ...prev,
    ]);
    setSubject('');
    setMessage('');
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 space-y-6">
      <h1 className="font-display text-2xl font-extrabold">Support Tickets</h1>
      <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-6 text-sm">
        <div>
          <label htmlFor="tkt-cat" className="block text-xs font-bold mb-1">Issue Category</label>
          <select id="tkt-cat" value={category} onChange={(e) => setCategory(e.target.value)} className="w-full rounded-xl border border-[var(--nb-border)] bg-[var(--nb-bg)] px-3 py-2">
            {CATEGORIES.map((c) => <option key={c} value={c}>{c.replaceAll('_', ' ')}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="tkt-subj" className="block text-xs font-bold mb-1">Subject</label>
          <input id="tkt-subj" required minLength={5} value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full rounded-xl border border-[var(--nb-border)] bg-[var(--nb-bg)] px-3 py-2" />
        </div>
        <div>
          <label htmlFor="tkt-msg" className="block text-xs font-bold mb-1">Description</label>
          <textarea id="tkt-msg" required minLength={10} rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className="w-full rounded-xl border border-[var(--nb-border)] bg-[var(--nb-bg)] px-3 py-2" />
        </div>
        <NbButton type="submit">Submit Support Ticket</NbButton>
      </form>

      {tickets.length > 0 && (
        <div className="space-y-2">
          {tickets.map((t) => (
            <div key={t.id} className="flex justify-between rounded-xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-4 text-sm">
              <div><p className="font-bold">{t.id} · {t.subject}</p><p className="text-xs text-[var(--nb-text-muted)]">{t.category}</p></div>
              <span className="text-xs font-bold text-[var(--nb-primary-link)]">{t.status}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
