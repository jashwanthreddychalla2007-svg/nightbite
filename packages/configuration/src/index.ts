import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'staging', 'production']).default('development'),
  TZ: z.literal('Asia/Kolkata').default('Asia/Kolkata'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  WEB_BASE_URL: z.string().url().default('http://localhost:3000'),
  DATABASE_URL: z.string().min(10),
  SUPABASE_URL: z.string().url().optional(),
  SUPABASE_ANON_KEY: z.string().optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),
  SUPABASE_JWT_SECRET: z.string().min(16).default('dev-only-jwt-secret-change-me'),
  SESSION_COOKIE_SECRET: z.string().min(16).default('dev-only-cookie-secret-change-me'),
  DELIVERY_OTP_HMAC_SECRET: z.string().min(16).default('dev-only-otp-hmac-secret-change-me'),
  PAYMENT_MODE: z.enum(['sandbox', 'live']).default('sandbox'),
  PAYMENT_PROVIDER: z.enum(['razorpay', 'cashfree', 'sandbox_mock']).default('sandbox_mock'),
  RAZORPAY_WEBHOOK_SECRET: z.string().optional(),
  CASHFREE_WEBHOOK_SECRET: z.string().optional(),
  ALLOW_TEST_PAYMENT_SIMULATION: z.coerce.boolean().default(true),
  MAINTENANCE_MODE: z.coerce.boolean().default(false),
});

export type AppConfig = z.infer<typeof envSchema>;

export function loadConfig(rawEnv: Record<string, string | undefined>): AppConfig {
  const parsed = envSchema.safeParse(rawEnv);
  if (!parsed.success) {
    throw new Error(`Invalid environment configuration: ${parsed.error.issues.map((i) => i.path.join('.')).join(', ')}`);
  }
  const cfg = parsed.data;
  if (cfg.NODE_ENV === 'production' && cfg.ALLOW_TEST_PAYMENT_SIMULATION) {
    throw new Error('SECURITY_POLICY_VIOLATION: ALLOW_TEST_PAYMENT_SIMULATION must be false in production.');
  }
  return cfg;
}
