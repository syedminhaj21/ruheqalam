import postgres from "postgres";

if (!process.env.DATABASE_URL_RW || !process.env.DATABASE_URL_RO) {
  throw new Error(
    "Missing structural configuration connection strings in env.",
  );
}

/**
 * Extract hostname from connection URL for SNI configuration.
 * Pooler requires explicit servername for proper tenant identification.
 */
function extractHostname(url: string): string {
  const match = url.match(/@([^/:]+)/);
  return match ? match[1] : "";
}

const hostnameRW = extractHostname(process.env.DATABASE_URL_RW);
const hostnameRO = extractHostname(process.env.DATABASE_URL_RO);

/** Read-write pool — Supabase transaction pooler (port 6543) via rq_read_write */
export const sqlWrite = postgres(process.env.DATABASE_URL_RW, {
  max: 10,
  ssl: {
    rejectUnauthorized: false,
    servername: hostnameRW,
  },
  idle_timeout: 20,
  connect_timeout: 10,
});

/** Read-only pool — Supabase Postgres via rq_read_only */
export const sqlRead = postgres(process.env.DATABASE_URL_RO, {
  max: 15,
  ssl: {
    rejectUnauthorized: false,
    servername: hostnameRO,
  },
  idle_timeout: 20,
  connect_timeout: 10,
});
