import { z } from 'zod';

const optionalNonEmpty = z
  .string()
  .optional()
  .transform((v) => {
    const trimmed = v?.trim();
    return trimmed && trimmed.length > 0 ? trimmed : undefined;
  });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z
    .string()
    .optional()
    .transform((v) => {
      const parsed = Number(v);
      return Number.isFinite(parsed) && parsed > 0 && parsed <= 65535 ? parsed : 3000;
    }),
  SESSION_SECRET: optionalNonEmpty.refine(
    (v) => v === undefined || v.length >= 16,
    'SESSION_SECRET must be at least 16 characters when provided',
  ),
  ADMIN_EMAIL: optionalNonEmpty.refine(
    (v) => v === undefined || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
    'ADMIN_EMAIL must be a valid email address',
  ),
  ADMIN_PASSWORD: optionalNonEmpty.refine(
    (v) => v === undefined || v.length >= 10,
    'ADMIN_PASSWORD must be at least 10 characters when provided',
  ),
  TURNSTILE_SECRET_KEY: optionalNonEmpty,
  WHATSAPP_PHONE: optionalNonEmpty,
  NEXT_PUBLIC_WHATSAPP_NUMBER: optionalNonEmpty,
  NEXT_PUBLIC_SITE_URL: optionalNonEmpty,
  DATABASE_URL: optionalNonEmpty,
  DIRECT_URL: optionalNonEmpty,
  UPSTASH_REDIS_REST_URL: optionalNonEmpty,
  UPSTASH_REDIS_REST_TOKEN: optionalNonEmpty,
  BLOB_READ_WRITE_TOKEN: optionalNonEmpty,
});

export type ServerEnv = z.infer<typeof envSchema>;

function loadAndValidateEnv(): ServerEnv {
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `  - ${issue.path.join('.') || 'ENV'}: ${issue.message}`)
      .join('\n');
    throw new Error(`Invalid environment configuration:\n${details}`);
  }
  return result.data;
}

export const env: ServerEnv = loadAndValidateEnv();
