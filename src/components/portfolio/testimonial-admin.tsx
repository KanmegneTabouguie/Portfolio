'use client';

import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, CheckCircle2, Clock3, Copy, ExternalLink, Eye, EyeOff, Languages, Loader2, LockKeyhole, LogOut, MessageSquareQuote, Plus, RefreshCw, Send, ShieldCheck, Sparkles, UserRound, X } from 'lucide-react';
import { createBrowserSupabaseClient, isSupabaseConfigured } from '@/lib/supabase';
import { cn } from '@/lib/utils';

type Testimonial = { id: string; quote: string; display_name: string; role_organization: string | null; avatar_url: string | null; language: string; status: 'pending' | 'approved' | 'rejected' | 'published'; created_at: string };
type Filter = 'all' | Testimonial['status'];

function PersonAvatar({ item }: { item: Testimonial }) {
  const initials = item.display_name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('');
  return <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 font-semibold text-primary">{item.avatar_url ? <img src={item.avatar_url} alt="" className="h-full w-full object-cover" /> : initials || <UserRound className="h-5 w-5" />}</div>;
}

export function TestimonialAdmin() {
  const configured = isSupabaseConfigured();
  const supabase = useMemo(() => configured ? createBrowserSupabaseClient() : null, [configured]);
  const [authenticated, setAuthenticated] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<Testimonial[]>([]);
  const [message, setMessage] = useState('');
  const [messageKind, setMessageKind] = useState<'success' | 'error'>('success');
  const [invitationLanguage, setInvitationLanguage] = useState('fr');
  const [invitationUrl, setInvitationUrl] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [showPassword, setShowPassword] = useState(false);

  const notify = (text: string, kind: 'success' | 'error' = 'success') => { setMessage(text); setMessageKind(kind); };
  const load = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    const session = (await supabase.auth.getSession()).data.session;
    const response = await fetch('/api/testimonials/admin', { headers: { authorization: `Bearer ${session?.access_token ?? ''}` } });
    const result = await response.json();
    if (!response.ok) notify(result.error ?? 'Unable to load recommendations.', 'error');
    setItems(result.items ?? []);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    if (!supabase) { setAuthChecked(true); return; }
    supabase.auth.getSession().then(({ data }) => { setAuthenticated(Boolean(data.session)); setAuthChecked(true); if (data.session) void load(); });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => { setAuthenticated(Boolean(session)); setAuthChecked(true); });
    return () => subscription.unsubscribe();
  }, [load, supabase]);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setLoading(true); setMessage('');
    const form = new FormData(event.currentTarget);
    const { error } = await supabase.auth.signInWithPassword({ email: String(form.get('email')), password: String(form.get('password')) });
    setLoading(false);
    if (error) notify(error.message, 'error'); else { notify('Welcome back.'); void load(); }
  }

  async function createInvitation() {
    if (!supabase) return;
    setLoading(true);
    const { data, error } = await supabase.rpc('create_testimonial_invitation', { p_expires_days: 30 });
    setLoading(false);
    if (error) return notify(error.message, 'error');
    const url = `${window.location.origin}/${invitationLanguage}/testimonial/${data}`;
    setInvitationUrl(url); await navigator.clipboard.writeText(url); notify('Invitation created and copied to your clipboard.');
  }

  async function setStatus(id: string, status: 'published' | 'rejected') {
    if (!supabase) return;
    const session = (await supabase.auth.getSession()).data.session;
    const response = await fetch('/api/testimonials/admin', { method: 'PATCH', headers: { 'content-type': 'application/json', authorization: `Bearer ${session?.access_token ?? ''}` }, body: JSON.stringify({ id, status }) });
    const result = await response.json();
    if (!response.ok) notify(result.error ?? 'Unable to update recommendation.', 'error'); else { notify(status === 'published' ? 'Recommendation published.' : 'Recommendation rejected.'); void load(); }
  }

  if (!configured) return <div className="mx-auto max-w-xl rounded-3xl border border-amber-200 bg-amber-50 p-8 text-center shadow-e1"><LockKeyhole className="mx-auto mb-4 h-10 w-10 text-amber-700" /><h1 className="mb-2 text-2xl font-semibold text-amber-950">Supabase configuration required</h1><p className="text-amber-900/80">Configure the variables listed in <code>.env.example</code>, then restart the application.</p></div>;
  if (!authChecked) return <div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" aria-label="Loading" /></div>;

  if (!authenticated) return (
    <div className="mx-auto grid min-h-[720px] max-w-5xl overflow-hidden rounded-[2rem] border border-border bg-card shadow-e3 lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden overflow-hidden bg-primary p-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10" /><div className="absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-black/10" />
        <div className="relative"><Link href="/en" className="inline-flex items-center gap-2 text-sm font-medium text-primary-foreground/80 hover:text-primary-foreground"><ArrowLeft className="h-4 w-4" />Back to portfolio</Link><div className="mt-16 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15"><MessageSquareQuote className="h-7 w-7" /></div><h1 className="mt-7 max-w-md text-4xl font-semibold leading-tight">Recommendations built on trust.</h1><p className="mt-5 max-w-md text-lg leading-relaxed text-primary-foreground/75">Create private invitation links, review every response, and publish only the recommendations you approve.</p></div>
        <div className="relative space-y-4">{[[ShieldCheck, 'Private, one-time invitation links'], [CheckCircle2, 'Review before anything is published'], [Sparkles, 'Consistent portfolio presentation']].map(([Icon, label]) => { const ItemIcon = Icon as typeof ShieldCheck; return <div key={label as string} className="flex items-center gap-3 text-sm text-primary-foreground/85"><span className="rounded-lg bg-white/10 p-2"><ItemIcon className="h-4 w-4" /></span>{label as string}</div>; })}</div>
      </section>
      <section className="flex items-center px-6 py-12 sm:px-12 lg:px-14"><div className="w-full"><Link href="/en" className="mb-10 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary lg:hidden"><ArrowLeft className="h-4 w-4" />Back to portfolio</Link><div className="mb-9"><div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 lg:hidden"><MessageSquareQuote className="h-6 w-6 text-primary" /></div><p className="mb-2 text-sm font-semibold uppercase tracking-[0.16em] text-primary">Portfolio administration</p><h2 className="text-3xl font-semibold tracking-tight">Welcome back</h2><p className="mt-3 text-muted-foreground">Sign in with your authorized Supabase account.</p></div>
        <form onSubmit={login} className="space-y-5"><label className="block"><span className="mb-2 block text-sm font-medium">Email address</span><input name="email" type="email" autoComplete="email" required placeholder="you@example.com" className="h-12 w-full rounded-xl border border-input bg-background px-4 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10" /></label><label className="block"><span className="mb-2 block text-sm font-medium">Password</span><span className="relative block"><input name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" required placeholder="Your password" className="h-12 w-full rounded-xl border border-input bg-background px-4 pr-12 outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/10" /><button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-muted-foreground hover:text-foreground" aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></span></label>{message && <p role="alert" className={cn('rounded-xl px-4 py-3 text-sm', messageKind === 'error' ? 'bg-destructive/10 text-destructive' : 'bg-green-50 text-green-800')}>{message}</p>}<button disabled={loading} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 font-semibold text-primary-foreground shadow-e1 transition hover:-translate-y-0.5 hover:shadow-e2 disabled:opacity-60">{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LockKeyhole className="h-4 w-4" />}Sign in securely</button></form><p className="mt-8 flex items-center justify-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="h-3.5 w-3.5" />Protected by Supabase Auth and Row Level Security</p>
      </div></section>
    </div>
  );

  const counts = { total: items.length, pending: items.filter((item) => item.status === 'pending').length, published: items.filter((item) => item.status === 'published').length };
  const filtered = filter === 'all' ? items : items.filter((item) => item.status === filter);

  return <div className="space-y-8">
    <header className="flex flex-col justify-between gap-5 md:flex-row md:items-center"><div><Link href="/en" className="mb-3 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"><ArrowLeft className="h-4 w-4" />Portfolio</Link><h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Testimonial workspace</h1><p className="mt-2 text-muted-foreground">Invite, review and publish professional recommendations.</p></div><div className="flex items-center gap-2"><button onClick={() => void load()} className="rounded-xl border border-border bg-card p-3 text-muted-foreground transition hover:bg-accent hover:text-foreground" aria-label="Refresh"><RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} /></button><button onClick={() => supabase?.auth.signOut()} className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm font-medium transition hover:bg-accent"><LogOut className="h-4 w-4" />Sign out</button></div></header>
    {message && <div className={cn('flex items-center gap-3 rounded-xl border px-4 py-3 text-sm', messageKind === 'error' ? 'border-destructive/20 bg-destructive/10 text-destructive' : 'border-green-200 bg-green-50 text-green-800')}>{messageKind === 'error' ? <X className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}{message}</div>}
    <section className="grid gap-4 sm:grid-cols-3">{[['Total', counts.total, MessageSquareQuote], ['Awaiting review', counts.pending, Clock3], ['Published', counts.published, CheckCircle2]].map(([label, value, Icon]) => { const StatIcon = Icon as typeof MessageSquareQuote; return <div key={label as string} className="rounded-2xl border border-border bg-card p-5 shadow-e1"><div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10"><StatIcon className="h-5 w-5 text-primary" /></div><p className="text-3xl font-semibold">{value as number}</p><p className="mt-1 text-sm text-muted-foreground">{label as string}</p></div>; })}</section>
    <section className="rounded-3xl border border-border bg-card p-6 shadow-e1 md:p-8"><div className="flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><span className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary"><Send className="h-3.5 w-3.5" />Private invitation</span><h2 className="text-2xl font-semibold">Request a recommendation</h2><p className="mt-2 text-sm text-muted-foreground">The link expires in 30 days and accepts one response.</p></div><div className="flex gap-2"><label className="relative"><Languages className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><select value={invitationLanguage} onChange={(event) => setInvitationLanguage(event.target.value)} className="h-11 rounded-xl border border-input bg-background pl-9 pr-8 text-sm"><option value="fr">Français</option><option value="en">English</option><option value="de">Deutsch</option></select></label><button onClick={createInvitation} disabled={loading} className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-e1 transition hover:shadow-e2 disabled:opacity-60"><Plus className="h-4 w-4" />Create link</button></div></div>{invitationUrl && <div className="mt-6 flex flex-col gap-2 rounded-2xl border border-primary/20 bg-primary/5 p-3 sm:flex-row sm:items-center"><code className="min-w-0 flex-1 truncate px-2 text-xs">{invitationUrl}</code><div className="flex gap-2"><button onClick={() => { void navigator.clipboard.writeText(invitationUrl); notify('Invitation copied.'); }} className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border bg-card px-3 py-2 text-sm font-medium sm:flex-none"><Copy className="h-4 w-4" />Copy</button><a href={invitationUrl} target="_blank" rel="noreferrer" className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border bg-card px-3 py-2 text-sm font-medium sm:flex-none"><ExternalLink className="h-4 w-4" />Preview</a></div></div>}</section>
    <section><div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><h2 className="text-2xl font-semibold">Recommendations</h2><p className="mt-1 text-sm text-muted-foreground">Nothing appears publicly until you publish it.</p></div><div className="flex flex-wrap gap-1 rounded-xl bg-muted p-1">{(['all', 'pending', 'published', 'rejected'] as Filter[]).map((value) => <button key={value} onClick={() => setFilter(value)} className={cn('rounded-lg px-3 py-2 text-xs font-medium capitalize transition', filter === value ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground')}>{value}</button>)}</div></div>
      {loading && items.length === 0 ? <div className="flex justify-center rounded-3xl border border-dashed py-20"><Loader2 className="h-7 w-7 animate-spin text-primary" /></div> : filtered.length === 0 ? <div className="rounded-3xl border border-dashed border-border bg-card/50 px-6 py-16 text-center"><MessageSquareQuote className="mx-auto mb-4 h-10 w-10 text-muted-foreground/50" /><h3 className="font-semibold">No recommendations here yet</h3><p className="mt-2 text-sm text-muted-foreground">Create an invitation or choose another filter.</p></div> : <div className="grid gap-5 lg:grid-cols-2">{filtered.map((item) => <article key={item.id} className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-e1"><div className="mb-5 flex items-start justify-between gap-3"><div className="flex items-center gap-3"><PersonAvatar item={item} /><div><p className="font-semibold">{item.display_name}</p><p className="line-clamp-1 text-sm text-muted-foreground">{item.role_organization || 'Role not provided'}</p></div></div><span className={cn('rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide', item.status === 'published' ? 'bg-green-100 text-green-800' : item.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800')}>{item.status}</span></div><blockquote className="flex-1 border-l-2 border-primary/30 pl-4 leading-relaxed text-muted-foreground">&ldquo;{item.quote}&rdquo;</blockquote><div className="mt-6 flex items-center justify-between border-t border-border pt-4"><span className="text-xs uppercase tracking-wide text-muted-foreground">{item.language} · {new Date(item.created_at).toLocaleDateString()}</span><div className="flex gap-2">{item.status !== 'published' && <button onClick={() => void setStatus(item.id, 'published')} className="inline-flex items-center gap-1.5 rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white"><Check className="h-3.5 w-3.5" />Publish</button>}{item.status !== 'rejected' && <button onClick={() => void setStatus(item.id, 'rejected')} className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold hover:bg-muted"><X className="h-3.5 w-3.5" />Reject</button>}</div></div></article>)}</div>}
    </section>
  </div>;
}
