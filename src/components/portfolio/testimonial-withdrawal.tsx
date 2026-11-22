'use client';

import { useState } from 'react';
import { CheckCircle2, Loader2, ShieldCheck, Trash2 } from 'lucide-react';

export function TestimonialWithdrawal({ token }: { token: string }) {
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [error, setError] = useState('');
  async function withdraw() {
    if (!confirm('Withdraw consent and permanently delete this recommendation?')) return;
    setState('loading');
    const response = await fetch('/api/testimonials/withdraw', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ token }) });
    const result = await response.json();
    if (!response.ok) { setError(result.error ?? 'Unable to withdraw the recommendation.'); setState('error'); }
    else setState('done');
  }
  if (state === 'done') return <div className="text-center"><CheckCircle2 className="mx-auto mb-4 h-12 w-12 text-green-600" /><h1 className="text-2xl font-semibold">Recommendation deleted</h1><p className="mt-3 text-muted-foreground">Your consent has been withdrawn and the recommendation and photo were removed.</p></div>;
  return <div className="text-center"><ShieldCheck className="mx-auto mb-4 h-12 w-12 text-primary" /><h1 className="text-2xl font-semibold">Manage your recommendation</h1><p className="mx-auto mt-3 max-w-md text-muted-foreground">This private link lets you withdraw publication consent and permanently delete your recommendation and uploaded photo.</p>{state === 'error' && <p className="mt-4 text-sm text-destructive">{error}</p>}<button onClick={withdraw} disabled={state === 'loading'} className="mt-8 inline-flex h-12 items-center gap-2 rounded-xl bg-destructive px-6 font-semibold text-destructive-foreground disabled:opacity-60">{state === 'loading' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}Withdraw and delete</button></div>;
}

