# Supabase testimonial workflow

## 1. Create and configure Supabase

1. Create a Supabase project.
2. Run `supabase/migrations/202611220001_testimonials.sql` in the SQL editor (or through the Supabase CLI).
3. Create your administrator in **Authentication → Users**.
4. Copy that user's UUID and authorize it:

```sql
insert into public.testimonial_admins(user_id)
values ('YOUR_AUTH_USER_UUID');
```

## 2. Configure the portfolio

Copy `.env.example` to `.env.local` and set:

```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
TESTIMONIAL_ENCRYPTION_KEY=
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=
```

Keep `SUPABASE_SECRET_KEY` server-only. Never prefix it with `NEXT_PUBLIC_`.

Generate `TESTIMONIAL_ENCRYPTION_KEY` with `openssl rand -hex 32`. Keep it stable: changing it before all pending recommendations are published or deleted makes those pending quotes impossible to decrypt. If omitted, the server derives the encryption key from the Supabase server secret for backward-compatible operation.

Create a Cloudflare Turnstile widget restricted to `kanmegne.com` and its `www` hostname. Put its public sitekey in `NEXT_PUBLIC_TURNSTILE_SITE_KEY` and its server-only secret in `TURNSTILE_SECRET_KEY`. Local development automatically uses Cloudflare's official always-pass test keys.

## 3. Use the workflow

1. Sign in at `/en/admin/testimonials`.
2. Select the invitation language and click **New invitation**. The one-time URL is copied to the clipboard.
3. Send the URL to the recommender.
4. The recommender submits a quote, display name, role/organization, optional photo, and publication consent.
5. Review the pending recommendation in the admin page and publish or reject it.
6. Published recommendations are appended to the two existing locale testimonials on the matching language homepage.
7. The recommender receives a private withdrawal link after submission. It permanently removes the recommendation and optional photo.

Invitation links expire after 30 days and accept one submission. Uploaded avatars are limited to JPG, PNG, or WebP files up to 2 MB. Public pages can select only published testimonial rows; invitation records and pending testimonials are protected by Row Level Security.

Pending testimonial text is encrypted with AES-256-GCM. It is decrypted by the authenticated server moderation route and converted to public plaintext only when you publish it. Avatar objects remain in a private bucket and are displayed through one-hour signed URLs. Submissions are limited to five attempts per IP hash per hour, and a daily Supabase Cron job removes expired invitations and old rate-limit records.

