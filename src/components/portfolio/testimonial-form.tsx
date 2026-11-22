'use client';

import { FormEvent, useState } from 'react';
import Script from 'next/script';
import { CheckCircle, ImagePlus, Send, UserRound } from 'lucide-react';

const copy = {
  en: {
    title: 'Share a recommendation', intro: 'André invited you to share a short professional recommendation. It will remain private until reviewed.',
    quote: 'Recommendation', quoteHint: 'What did André contribute, and what professional quality stood out?',
    name: 'Display name', role: 'Role and organization', roleHint: 'For example: IT Manager, HDI Global SE France',
    photo: 'Profile picture (optional)', consent: 'I authorize André to publish this recommendation and the information entered above.',
    submit: 'Submit recommendation', success: 'Thank you. Your recommendation was submitted for review.', error: 'The recommendation could not be submitted.',
  },
  fr: {
    title: 'Partager une recommandation', intro: 'André vous invite à partager une courte recommandation professionnelle. Elle restera privée jusqu’à sa validation.',
    quote: 'Recommandation', quoteHint: 'Quelle a été la contribution d’André et quelle qualité professionnelle vous a marqué ?',
    name: 'Nom affiché', role: 'Fonction et organisation', roleHint: 'Exemple : Responsable IT, HDI Global SE France',
    photo: 'Photo de profil (facultative)', consent: 'J’autorise André à publier cette recommandation et les informations saisies ci-dessus.',
    submit: 'Envoyer la recommandation', success: 'Merci. Votre recommandation a été envoyée pour validation.', error: 'La recommandation n’a pas pu être envoyée.',
  },
  de: {
    title: 'Empfehlung abgeben', intro: 'André hat Sie eingeladen, eine kurze berufliche Empfehlung abzugeben. Sie bleibt bis zur Prüfung privat.',
    quote: 'Empfehlung', quoteHint: 'Was hat André beigetragen und welche berufliche Qualität ist Ihnen aufgefallen?',
    name: 'Anzeigename', role: 'Rolle und Organisation', roleHint: 'Zum Beispiel: IT-Manager, HDI Global SE France',
    photo: 'Profilbild (optional)', consent: 'Ich erlaube André, diese Empfehlung und die oben eingegebenen Informationen zu veröffentlichen.',
    submit: 'Empfehlung senden', success: 'Vielen Dank. Ihre Empfehlung wurde zur Prüfung eingereicht.', error: 'Die Empfehlung konnte nicht gesendet werden.',
  },
} as const;

export function TestimonialForm({ token, lang }: { token: string; lang: string }) {
  const strings = copy[lang as keyof typeof copy] ?? copy.en;
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [characters, setCharacters] = useState(0);
  const [withdrawalUrl, setWithdrawalUrl] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('sending');
    const body = new FormData(event.currentTarget);
    body.set('token', token);
    body.set('language', lang);
    body.set('consent', body.get('consent') === 'on' ? 'true' : 'false');
    try {
      const response = await fetch('/api/testimonials/submit', { method: 'POST', body });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? strings.error);
      setWithdrawalUrl(result.withdrawalUrl ?? '');
      setStatus('success');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : strings.error);
      setStatus('error');
    }
  }

  if (status === 'success') {
    return <div className="mx-auto max-w-xl rounded-2xl border border-green-200 bg-green-50 p-8 text-center"><CheckCircle className="mx-auto mb-4 h-10 w-10 text-green-600" /><p className="font-medium text-green-900">{strings.success}</p>{withdrawalUrl && <a href={withdrawalUrl} className="mt-5 inline-flex rounded-lg border border-green-300 bg-white px-4 py-2 text-sm font-medium text-green-900">Manage or withdraw my recommendation</a>}<p className="mt-3 text-xs text-green-800/70">Keep this private link if you may want to withdraw consent later.</p></div>;
  }

  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-border bg-card p-6 shadow-e2 md:p-10">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10"><UserRound className="h-7 w-7 text-primary" /></div>
        <h1 className="mb-3 text-3xl font-semibold">{strings.title}</h1>
        <p className="text-muted-foreground">{strings.intro}</p>
      </div>
      <form onSubmit={submit} className="space-y-6">
        <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js" strategy="afterInteractive" />
        <label className="block"><span className="mb-2 block font-medium">{strings.quote}</span><textarea name="quote" required minLength={20} maxLength={500} rows={6} onChange={(e) => setCharacters(e.target.value.length)} placeholder={strings.quoteHint} className="w-full rounded-xl border border-input bg-background px-4 py-3 outline-none focus:ring-2 focus:ring-ring" /><span className="mt-1 block text-right text-xs text-muted-foreground">{characters}/500</span></label>
        <label className="block"><span className="mb-2 block font-medium">{strings.name}</span><input name="displayName" required maxLength={80} className="h-11 w-full rounded-xl border border-input bg-background px-4 outline-none focus:ring-2 focus:ring-ring" /></label>
        <label className="block"><span className="mb-2 block font-medium">{strings.role}</span><input name="roleOrganization" maxLength={120} placeholder={strings.roleHint} className="h-11 w-full rounded-xl border border-input bg-background px-4 outline-none focus:ring-2 focus:ring-ring" /></label>
        <label className="block"><span className="mb-2 flex items-center gap-2 font-medium"><ImagePlus className="h-4 w-4" />{strings.photo}</span><input name="avatar" type="file" accept="image/jpeg,image/png,image/webp" className="block w-full text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-primary/10 file:px-4 file:py-2 file:font-medium file:text-primary" /></label>
        <label className="flex items-start gap-3 rounded-xl bg-muted p-4"><input name="consent" type="checkbox" required className="mt-1 h-4 w-4 accent-primary" /><span className="text-sm text-muted-foreground">{strings.consent}</span></label>
        <div className="cf-turnstile" data-sitekey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? '1x00000000000000000000AA'} data-theme="light" data-size="flexible" />
        {status === 'error' && <p role="alert" className="text-sm text-destructive">{message || strings.error}</p>}
        <button type="submit" disabled={status === 'sending'} className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 font-medium text-primary-foreground disabled:opacity-60"><Send className="h-4 w-4" />{status === 'sending' ? '…' : strings.submit}</button>
      </form>
    </div>
  );
}

