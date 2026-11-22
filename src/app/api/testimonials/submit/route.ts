import { NextResponse } from 'next/server';
import { createServiceSupabaseClient } from '@/lib/supabase';
import { createSecureToken, encryptTestimonial, hashSecurityValue, hashVisitorIp } from '@/lib/testimonial-security';

const allowedLanguages = new Set(['en', 'fr', 'de']);
const allowedImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const token = String(form.get('token') ?? '');
    const quote = String(form.get('quote') ?? '').trim();
    const displayName = String(form.get('displayName') ?? '').trim();
    const roleOrganization = String(form.get('roleOrganization') ?? '').trim();
    const language = String(form.get('language') ?? 'en');
    const consent = form.get('consent') === 'true';
    const turnstileToken = String(form.get('cf-turnstile-response') ?? '');
    const avatar = form.get('avatar');

    if (!/^[a-f0-9]{64}$/i.test(token)) return NextResponse.json({ error: 'Invalid invitation.' }, { status: 400 });
    if (quote.length < 20 || quote.length > 500) return NextResponse.json({ error: 'Recommendation must contain 20 to 500 characters.' }, { status: 400 });
    if (!displayName || displayName.length > 80) return NextResponse.json({ error: 'Display name is required.' }, { status: 400 });
    if (roleOrganization.length > 120) return NextResponse.json({ error: 'Role and organization is too long.' }, { status: 400 });
    if (!allowedLanguages.has(language)) return NextResponse.json({ error: 'Unsupported language.' }, { status: 400 });
    if (!consent) return NextResponse.json({ error: 'Publication consent is required.' }, { status: 400 });

    const supabase = createServiceSupabaseClient();
    let avatarPath: string | null = null;

    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown';
    const ipHash = hashVisitorIp(ip);
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count } = await supabase.from('testimonial_rate_limits').select('id', { count: 'exact', head: true }).eq('ip_hash', ipHash).gte('created_at', oneHourAgo);
    if ((count ?? 0) >= 5) return NextResponse.json({ error: 'Too many attempts. Please try again later.' }, { status: 429 });
    await supabase.from('testimonial_rate_limits').insert({ ip_hash: ipHash });

    const turnstileSecret = process.env.TURNSTILE_SECRET_KEY ?? (process.env.NODE_ENV !== 'production' ? '1x0000000000000000000000000000000AA' : '');
    if (!turnstileSecret) return NextResponse.json({ error: 'Human verification is not configured.' }, { status: 503 });
    const verification = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ secret: turnstileSecret, response: turnstileToken, remoteip: ip, idempotency_key: crypto.randomUUID() }),
    });
    const verificationResult = await verification.json() as { success?: boolean };
    if (!verificationResult.success) return NextResponse.json({ error: 'Human verification failed. Please try again.' }, { status: 400 });

    const tokenHash = hashSecurityValue(token);
    const { data: invitation } = await supabase
      .from('testimonial_invitations')
      .select('id, status, expires_at')
      .eq('token_hash', tokenHash)
      .maybeSingle();
    if (!invitation || invitation.status !== 'pending' || new Date(invitation.expires_at) <= new Date()) {
      return NextResponse.json({ error: 'This invitation is invalid, expired or already used.' }, { status: 400 });
    }

    if (avatar instanceof File && avatar.size > 0) {
      if (avatar.size > 2 * 1024 * 1024 || !allowedImageTypes.has(avatar.type)) {
        return NextResponse.json({ error: 'Avatar must be a JPG, PNG or WebP file under 2 MB.' }, { status: 400 });
      }
      const extension = avatar.type === 'image/png' ? 'png' : avatar.type === 'image/webp' ? 'webp' : 'jpg';
      avatarPath = `${invitation.id}/${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await supabase.storage.from('testimonial-avatars').upload(avatarPath, avatar, {
        contentType: avatar.type,
        upsert: false,
      });
      if (uploadError) throw uploadError;
    }

    const encrypted = encryptTestimonial(quote);
    const withdrawalToken = createSecureToken();
    const { error } = await supabase.rpc('submit_testimonial_secure', {
      p_token: token,
      p_quote_ciphertext: encrypted.ciphertext,
      p_quote_iv: encrypted.iv,
      p_quote_auth_tag: encrypted.authTag,
      p_display_name: displayName,
      p_role_organization: roleOrganization,
      p_language: language,
      p_consent: consent,
      p_avatar_path: avatarPath,
      p_withdrawal_token_hash: hashSecurityValue(withdrawalToken),
    });
    if (error) {
      if (avatarPath) await supabase.storage.from('testimonial-avatars').remove([avatarPath]);
      return NextResponse.json({ error: 'This invitation is invalid, expired or already used.' }, { status: 400 });
    }
    return NextResponse.json({ ok: true, withdrawalUrl: `/${language}/testimonial/manage/${withdrawalToken}` });
  } catch (error) {
    console.error('Testimonial submission failed:', error);
    return NextResponse.json({ error: 'Unable to submit the recommendation.' }, { status: 500 });
  }
}

