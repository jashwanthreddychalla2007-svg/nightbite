'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { NbButton } from '@nightbite/web-ui';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="mx-auto max-w-md px-4 py-12 space-y-5">
      <h1 className="font-display text-2xl font-extrabold">Sign In to NIGHTBITE</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSubmitted(true);
        }}
        className="space-y-4 rounded-2xl border border-[var(--nb-border)] bg-[var(--nb-surface)] p-6"
      >
        <div>
          <label htmlFor="login-email" className="block text-xs font-bold mb-1">Email</label>
          <input id="login-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-[var(--nb-border)] bg-[var(--nb-bg)] px-3 py-2 text-sm" />
        </div>
        <div>
          <label htmlFor="login-password" className="block text-xs font-bold mb-1">Password</label>
          <input id="login-password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl border border-[var(--nb-border)] bg-[var(--nb-bg)] px-3 py-2 text-sm" />
        </div>
        <NbButton type="submit" className="w-full">Sign In</NbButton>
        {submitted && <p className="text-xs text-[var(--nb-text-muted)]">Connect Supabase Auth PKCE environment variables to complete live login.</p>}
        <div className="flex justify-between text-xs pt-2">
          <Link href="/forgot-password" className="text-[var(--nb-primary-link)] hover:underline">Forgot password?</Link>
          <Link href="/register" className="text-[var(--nb-primary-link)] hover:underline">Create account</Link>
        </div>
      </form>
    </div>
  );
}
