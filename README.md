# Ruheqalam Art Portfolio

Production-ready art gallery for [ruheqalam.art](https://ruheqalam.art), built with Next.js App Router, Supabase, Cloudinary, Resend, and Telegram notifications.

## Stack

- **Next.js 15** (App Router) + TypeScript
- **Tailwind CSS** (mobile-first, RTL-aware)
- **Supabase** (Postgres, Vault, Auth, Storage) + native **`postgres`** SQL (no ORM)
- **Cloudinary** (optimized images/video)
- **Resend** + react-email
- **next-intl** (English / Arabic)
- **GitHub Actions** keep-alive cron for Supabase free tier

## Getting started

1. Set environment variables (`.env.local` is optional). See **[docs/environment-setup.md](docs/environment-setup.md)** for where to get each value from Supabase, Cloudinary, Resend, and Telegram.

   **PowerShell (one session):**

   ```powershell
   Copy-Item scripts\set-dev-env.ps1.example scripts\set-dev-env.ps1
   # Edit set-dev-env.ps1 with your keys
   . .\scripts\set-dev-env.ps1
   ```

   Or use **Windows User environment variables** (persistent; restart the terminal after saving).

2. Run `supabase/migrations/001_ruheqalam_schema.sql`, configure Vault (`002_vault_setup.md`), and set `DATABASE_URL_RO` / `DATABASE_URL_RW`.

3. Optional: `supabase/seed.example.sql` on Dev.

4. Install and run:

   ```bash
   npm install
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000) (redirects to `/en`).

## Environments

| Environment | Postgres roles | Cloudinary | Telegram |
|-------------|----------------|------------|----------|
| Local | Dev DB (`rq_read_*`) | Sandbox folder | Test channel |
| Vercel Production | Prod DB (`rq_read_*`) | Production folder | Ops channel |

Set the same variable names in the Vercel dashboard for production. Add `PRODUCTION_CRON_SECRET` to GitHub repository secrets (must match `CRON_SECRET` on Vercel).

## Project structure

```
src/
  app/[locale]/          # Localized pages
  app/api/cron/          # Keep-alive endpoint
  actions/               # Server Actions (enquiry, search)
  components/            # UI (gallery, search, enquiry drawer)
  config/env.ts          # Zod env contract
  lib/db.ts              # sqlRead / sqlWrite → Supabase Postgres
  lib/supabase/          # Auth (SSR), Storage helpers
  lib/                   # Cloudinary, Telegram, Resend
  app/studio/gateway/    # Admin upload portal
  emails/                # react-email templates
supabase/migrations/     # Database schema
.github/workflows/       # Keep-alive cron
.cursor/                 # Cursor rules & skills
```

## Keep-alive

GitHub Actions calls `GET /api/cron/keep-alive?secret=...` twice weekly. Configure `PRODUCTION_CRON_SECRET` in GitHub and `CRON_SECRET` in Vercel with the same value.

## Important

- **`price` is stored in the database but must never appear in the UI.**
- All enquiry mutations go through validated Server Actions only.
