import { createClient } from '@supabase/supabase-js';

export type PublishedTestimonial = {
  id: string;
  quote: string;
  display_name: string;
  role_organization: string | null;
  avatar_url: string | null;
  language: string;
  display_order: number;
};

export function isSupabaseConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL
      && (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
  );
}

export function createBrowserSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error('Supabase public environment variables are not configured.');
  return createClient(url, key);
}

export function createServiceSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Supabase server environment variables are not configured.');
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export async function getPublishedTestimonials(language: string): Promise<PublishedTestimonial[]> {
  if (!isSupabaseConfigured()) return [];

  const hasServerKey = Boolean(process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY);
  const client = hasServerKey ? createServiceSupabaseClient() : createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const { data, error } = await client
    .from('testimonials')
    .select('id, quote, display_name, role_organization, avatar_url, avatar_path, language, display_order')
    .eq('status', 'published')
    .in('language', [language, 'all'])
    .order('display_order', { ascending: true })
    .order('published_at', { ascending: false });

  if (error) {
    console.error('Unable to load published testimonials:', error.message);
    return [];
  }
  return Promise.all((data ?? []).map(async (item) => {
    let avatarUrl = item.avatar_url;
    if (hasServerKey && item.avatar_path) avatarUrl = (await client.storage.from('testimonial-avatars').createSignedUrl(item.avatar_path, 3600)).data?.signedUrl ?? null;
    return { ...item, avatar_url: avatarUrl };
  }));
}

