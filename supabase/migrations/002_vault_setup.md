# Vault secret for PII encryption

1. Open Supabase Dashboard → **Database** → **Vault** (or SQL).
2. Create a secret named **`db_encryption_key`** with a long random value.
3. Re-run grants if needed after roles exist.

Connection strings for the app (Settings → Database → Connection string):

- **`DATABASE_URL_RO`** — user `rq_read_only` (Session or Transaction pooler URI)
- **`DATABASE_URL_RW`** — user `rq_read_write`

Run the schema grant migration `supabase/migrations/004_grant_rq_read_write_permissions.sql` after the Vault and role setup.

Replace placeholder passwords from `001_ruheqalam_schema.sql` before connecting.
