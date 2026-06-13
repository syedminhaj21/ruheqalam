# Environment variables

Supabase is the **infrastructure host**. The app uses:

- **`postgres`** (`DATABASE_URL_*`) — native SQL to the `ruheqalam` schema
- **`@supabase/ssr`** — Auth sessions in middleware
- **`@supabase/supabase-js`** — Storage uploads, service-role tasks

## Required variables

| Variable                        | Where to get it                                                                               |
| ------------------------------- | --------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Supabase Dashboard → **Settings → API** → Project URL                                         |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Same → `anon` public key                                                                      |
| `SUPABASE_SERVICE_ROLE_KEY`     | Same → `service_role` secret (server only)                                                    |
| `DATABASE_URL_RW`               | **Database → Connection string** → Transaction pooler (port **6543**) as user `rq_read_write` |
| `DATABASE_URL_RO`               | Connection string for user `rq_read_only`                                                     |
| `CLOUDINARY_*`                  | [Cloudinary Console](https://console.cloudinary.com)                                          |
| `TELEGRAM_*`                    | [@BotFather](https://t.me/BotFather)                                                          |
| `RESEND_API_KEY`                | [Resend](https://resend.com)                                                                  |
| `CRON_SECRET`                   | Generate locally                                                                              |

## Database setup

1. Run `supabase/migrations/001_ruheqalam_schema.sql` in the Supabase SQL editor.
2. Set role passwords; create Vault secret **`db_encryption_key`** (`002_vault_setup.md`).
3. Run the schema grant migration: `supabase/migrations/004_grant_rq_read_write_permissions.sql`.
4. Create Storage bucket **`art-media`** (public or signed URLs per your policy).
5. Optional seed: `supabase/seed.example.sql`.

## Architecture

```
Next.js App
├── sqlRead / sqlWrite  ──► Supabase Postgres (ruheqalam schema, native SQL)
├── @supabase/ssr       ──► Supabase Auth (middleware, sessions)
└── Storage SDK         ──► Supabase Storage (media buckets)
```

## PowerShell session

```powershell
Copy-Item scripts\set-dev-env.ps1.example scripts\set-dev-env.ps1
. .\scripts\set-dev-env.ps1
npm run dev
```
