import React from 'react';

export function LegalDocumentView({
  title,
  lastUpdated = '2026-12-11',
  sections,
}: {
  title: string;
  lastUpdated?: string;
  sections: Array<{ heading: string; body: string }>;
}) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 space-y-6">
      <header className="space-y-2 border-b border-[var(--nb-border)] pb-4">
        <span className="inline-block rounded-md bg-[var(--nb-accent)] px-2.5 py-0.5 text-xs font-bold text-[var(--nb-on-accent)]">
          DRAFT PENDING QUALIFIED LEGAL REVIEW
        </span>
        <h1 className="font-display text-3xl font-extrabold">{title}</h1>
        <p className="text-xs text-[var(--nb-text-muted)]">
          Version Date: {lastUpdated} · Entity: [LEGAL_ENTITY_PENDING_INCORPORATION] · Support: support@nightbite.example
        </p>
      </header>
      <div className="space-y-5">
        {sections.map((s) => (
          <section key={s.heading} className="space-y-1.5">
            <h2 className="font-display text-lg font-bold">{s.heading}</h2>
            <p className="text-sm leading-relaxed text-[var(--nb-text-secondary)]">{s.body}</p>
          </section>
        ))}
      </div>
    </article>
  );
}
