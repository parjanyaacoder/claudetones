# claudetones — web

The marketing site + license backend for the [claudetones](../) Claude Code plugin.

- **Landing page** with live audio simulation and soundboard matrix
- **Pack Studio** for custom soundpack composition
- **Analytics** via `@vercel/analytics`
- **`/api/verify`** — the endpoint the plugin calls from `/claudetones unlock`

It runs with **zero configuration** in development.

## Develop

```bash
npm install
npm run dev        # http://localhost:3000
```

## Environment

Copy `.env.example` to `.env.local` and fill in what you have.

| Variable | Needed | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | prod | Canonical URL and metadata |
| `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` | prod | License storage |
| `RESEND_API_KEY` / `EMAIL_FROM` | optional | Email notifications |

## Supabase

Run [`supabase/schema.sql`](./supabase/schema.sql) in the SQL editor. It creates a
single `licenses` table with RLS enabled and no policies, so only the service role
(the server) can touch it.

## Deploy

Vercel → set the project **root directory to `web`** → add the env vars above.

## Before launch (TODO)

- [ ] Move the Pro clips out of `public/sounds/` to the private R2 bucket and
      serve them through authenticated, watermarked, presigned URLs. Right now the
      site ships full-length Pro previews, which is fine for pre-launch only.
- [ ] Remove `OFFLINE_UNLOCK` in `../hooks/register.ts` so the plugin trusts only
      this backend.
- [ ] Add rate limiting to `/api/verify` and `/api/license/claim`.
