create extension if not exists pgcrypto;

create table if not exists public.testimonial_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.testimonial_invitations (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null unique,
  status text not null default 'pending' check (status in ('pending', 'submitted', 'expired', 'revoked')),
  expires_at timestamptz not null,
  submitted_at timestamptz,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null unique references public.testimonial_invitations(id) on delete cascade,
  quote text not null check (char_length(quote) between 20 and 500),
  display_name text not null check (char_length(display_name) between 1 and 80),
  role_organization text check (char_length(role_organization) <= 120),
  avatar_url text,
  language text not null default 'en' check (language in ('en', 'fr', 'de', 'all')),
  consent_to_publish boolean not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'published')),
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);

alter table public.testimonial_admins enable row level security;
alter table public.testimonial_invitations enable row level security;
alter table public.testimonials enable row level security;

create or replace function public.is_testimonial_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.testimonial_admins where user_id = auth.uid()) $$;

create policy "admins read invitations" on public.testimonial_invitations
  for select using (public.is_testimonial_admin());
create policy "admins read testimonials" on public.testimonials
  for select using (public.is_testimonial_admin() or status = 'published');
create policy "public reads published testimonials" on public.testimonials
  for select using (status = 'published');
create policy "admins update testimonials" on public.testimonials
  for update using (public.is_testimonial_admin()) with check (public.is_testimonial_admin());

create or replace function public.create_testimonial_invitation(p_expires_days integer default 30)
returns text language plpgsql security definer set search_path = public
as $$
declare raw_token text;
begin
  if not public.is_testimonial_admin() then raise exception 'not authorized'; end if;
  raw_token := encode(gen_random_bytes(32), 'hex');
  insert into public.testimonial_invitations(token_hash, expires_at, created_by)
  values (encode(digest(raw_token, 'sha256'), 'hex'), now() + make_interval(days => greatest(1, least(p_expires_days, 90))), auth.uid());
  return raw_token;
end $$;

create or replace function public.submit_testimonial(
  p_token text,
  p_quote text,
  p_display_name text,
  p_role_organization text,
  p_language text,
  p_consent boolean,
  p_avatar_url text default null
)
returns uuid language plpgsql security definer set search_path = public
as $$
declare invitation public.testimonial_invitations%rowtype;
declare new_id uuid;
begin
  select * into invitation from public.testimonial_invitations
  where token_hash = encode(digest(p_token, 'sha256'), 'hex') for update;
  if invitation.id is null or invitation.status <> 'pending' or invitation.expires_at <= now() then
    raise exception 'invalid or expired invitation';
  end if;
  if not p_consent then raise exception 'publication consent is required'; end if;

  insert into public.testimonials(invitation_id, quote, display_name, role_organization, language, consent_to_publish, avatar_url)
  values (invitation.id, trim(p_quote), trim(p_display_name), nullif(trim(p_role_organization), ''), p_language, true, p_avatar_url)
  returning id into new_id;
  update public.testimonial_invitations set status = 'submitted', submitted_at = now() where id = invitation.id;
  return new_id;
end $$;

grant execute on function public.submit_testimonial(text,text,text,text,text,boolean,text) to anon, authenticated;
grant execute on function public.create_testimonial_invitation(integer) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('testimonial-avatars', 'testimonial-avatars', true, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- After creating your Supabase Auth user, authorize it once:
-- insert into public.testimonial_admins(user_id) values ('YOUR_AUTH_USER_UUID');

