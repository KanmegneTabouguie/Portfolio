import { NextResponse } from 'next/server';
import { createServiceSupabaseClient } from '@/lib/supabase';
import { hashSecurityValue } from '@/lib/testimonial-security';

export async function POST(request: Request) {
  const { token } = await request.json() as { token?: string };
  if (!token || !/^[a-f0-9]{64}$/i.test(token)) return NextResponse.json({ error: 'Invalid withdrawal link.' }, { status: 400 });
  const service = createServiceSupabaseClient();
  const { data } = await service.from('testimonials').select('id, avatar_path').eq('withdrawal_token_hash', hashSecurityValue(token)).maybeSingle();
  if (!data) return NextResponse.json({ error: 'This withdrawal link is invalid or already used.' }, { status: 404 });
  if (data.avatar_path) await service.storage.from('testimonial-avatars').remove([data.avatar_path]);
  const { error } = await service.from('testimonials').delete().eq('id', data.id);
  return error ? NextResponse.json({ error: error.message }, { status: 500 }) : NextResponse.json({ ok: true });
}

