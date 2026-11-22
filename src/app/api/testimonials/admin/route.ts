import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { createServiceSupabaseClient } from '@/lib/supabase';
import { decryptTestimonial } from '@/lib/testimonial-security';

async function authorize(request: Request) {
  const bearer = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!bearer || !url || !key) return null;
  const publicClient = createClient(url, key, { auth: { persistSession: false } });
  const { data } = await publicClient.auth.getUser(bearer);
  if (!data.user) return null;
  const service = createServiceSupabaseClient();
  const { data: admin } = await service.from('testimonial_admins').select('user_id').eq('user_id', data.user.id).maybeSingle();
  return admin ? service : null;
}

export async function GET(request: Request) {
  const service = await authorize(request);
  if (!service) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  const { data, error } = await service.from('testimonials').select('*').order('created_at', { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const items = await Promise.all((data ?? []).map(async (item) => {
    let quote = item.quote;
    if (!quote && item.quote_ciphertext && item.quote_iv && item.quote_auth_tag) quote = decryptTestimonial(item.quote_ciphertext, item.quote_iv, item.quote_auth_tag);
    let avatar_url = null;
    if (item.avatar_path) avatar_url = (await service.storage.from('testimonial-avatars').createSignedUrl(item.avatar_path, 3600)).data?.signedUrl ?? null;
    return { ...item, quote, avatar_url, quote_ciphertext: undefined, quote_iv: undefined, quote_auth_tag: undefined, withdrawal_token_hash: undefined };
  }));
  return NextResponse.json({ items });
}

export async function PATCH(request: Request) {
  const service = await authorize(request);
  if (!service) return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  const { id, status } = await request.json() as { id?: string; status?: 'published' | 'rejected' };
  if (!id || !['published', 'rejected'].includes(status ?? '')) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  const { data: current } = await service.from('testimonials').select('*').eq('id', id).maybeSingle();
  if (!current) return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  const update: Record<string, unknown> = { status, published_at: status === 'published' ? new Date().toISOString() : null };
  if (status === 'published' && !current.quote) {
    update.quote = decryptTestimonial(current.quote_ciphertext, current.quote_iv, current.quote_auth_tag);
    update.quote_ciphertext = null; update.quote_iv = null; update.quote_auth_tag = null;
  }
  const { error } = await service.from('testimonials').update(update).eq('id', id);
  return error ? NextResponse.json({ error: error.message }, { status: 500 }) : NextResponse.json({ ok: true });
}

