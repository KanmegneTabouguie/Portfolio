create extension if not exists pg_cron;

alter table public.testimonials alter column quote drop not null;
alter table public.testimonials add column if not exists quote_ciphertext text;
alter table public.testimonials add column if not exists quote_iv text;
alter table public.testimonials add column if not exists quote_auth_tag text;
alter table public.testimonials add column if not exists avatar_path text;
alter table public.testimonials add column if not exists withdrawal_token_hash text unique;
alter table public.testimonials add constraint testimonial_content_present
  check (quote is not null or (quote_ciphertext is not null and quote_iv is not null and quote_auth_tag is not null)) not valid;
alter table public.testimonials validate constraint testimonial_content_present;

create table if not exists public.testimonial_rate_limits (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists testimonial_rate_limits_lookup on public.testimonial_rate_limits(ip_hash, created_at desc);
alter table public.testimonial_rate_limits enable row level security;

drop function if exists public.submit_testimonial(text,text,text,text,text,boolean,text);

create or replace function public.submit_testimonial_secure(
  p_token text,
  p_quote_ciphertext text,
  p_quote_iv text,
  p_quote_auth_tag text,
  p_display_name text,
  p_role_organization text,
  p_language text,
  p_consent boolean,
  p_avatar_path text,
  p_withdrawal_token_hash text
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

  insert into public.testimonials(
    invitation_id, quote, quote_ciphertext, quote_iv, quote_auth_tag,
    display_name, role_organization, language, consent_to_publish,
    avatar_path, withdrawal_token_hash
  ) values (
    invitation.id, null, p_quote_ciphertext, p_quote_iv, p_quote_auth_tag,
    trim(p_display_name), nullif(trim(p_role_organization), ''), p_language, true,
    p_avatar_path, p_withdrawal_token_hash
  ) returning id into new_id;
  update public.testimonial_invitations set status = 'submitted', submitted_at = now() where id = invitation.id;
  return new_id;
end $$;

revoke all on function public.submit_testimonial_secure(text,text,text,text,text,text,text,boolean,text,text) from public, anon, authenticated;
grant execute on function public.submit_testimonial_secure(text,text,text,text,text,text,text,boolean,text,text) to service_role;

update storage.buckets set public = false where id = 'testimonial-avatars';

create or replace function public.cleanup_testimonial_security_data()
returns void language plpgsql security definer set search_path = public
as $$
begin
  delete from public.testimonial_invitations where status = 'pending' and expires_at < now();
  delete from public.testimonial_rate_limits where created_at < now() - interval '24 hours';
end $$;

do $$
begin
  perform cron.unschedule('testimonial-security-cleanup')
  where exists (select 1 from cron.job where jobname = 'testimonial-security-cleanup');
exception when others then null;
end $$;
select cron.schedule('testimonial-security-cleanup', '17 3 * * *', 'select public.cleanup_testimonial_security_data()');

