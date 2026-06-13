import { z } from "zod";

const pgUrl = z
  .string()
  .min(8)
  .refine(
    (v) => v.startsWith("postgres://") || v.startsWith("postgresql://"),
    "Expected a Postgres connection string",
  );

const envSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  DATABASE_URL_RW: pgUrl,
  DATABASE_URL_RO: pgUrl,
  CLOUDINARY_CLOUD_NAME: z.string().min(1),
  CLOUDINARY_API_KEY: z.string().min(1),
  CLOUDINARY_API_SECRET: z.string().min(1),
  TELEGRAM_BOT_TOKEN: z.string().min(1),
  TELEGRAM_CHAT_ID: z.string().min(1),
  RESEND_API_KEY: z.string().min(1),
  CRON_SECRET: z.string().min(1),
  RESEND_FROM_EMAIL: z.string().email().optional(),
});

export type Env = z.infer<typeof envSchema>;

function parseEnv(): Env {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const missing = parsed.error.issues.map((i) => i.path.join(".")).join(", ");
    throw new Error(
      `Invalid environment configuration: ${missing}. ` +
        `See docs/environment-setup.md and scripts/set-dev-env.ps1.example.`,
    );
  }
  return parsed.data;
}

export const env = parseEnv();
