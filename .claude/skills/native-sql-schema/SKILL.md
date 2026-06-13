---
name: native-sql-schema
description: Supabase-hosted ruheqalam Postgres schema, postgres-js pools, and Vault encryption. Use when changing migrations, SQL, or database access — not for Auth/Storage SDK work.
---

# Native SQL on Supabase (Ruheqalam)

## Infrastructure

- **Host**: Supabase (Postgres, Vault, Auth, Storage)
- **Driver**: `postgres` → `sqlRead` / `sqlWrite`
- **SDK**: `@supabase/ssr` / `@supabase/supabase-js` for Auth & Storage only

## Files

- `supabase/migrations/001_ruheqalam_schema.sql`
- `src/lib/db.ts` — connection pools (SSL required)
- `src/lib/supabase/` — Auth & Storage clients

## Rules

- Schema `ruheqalam`; bigint IDs
- Native SQL user `rq_read_write` must have schema usage and table/sequence privileges on `ruheqalam`
- Enquiries: `ruheqalam.create_enquiry()` (Vault key, no app-side encryption secret)
- Public selects omit `price`

The required grants are included in `supabase/migrations/004_grant_rq_read_write_permissions.sql`.
