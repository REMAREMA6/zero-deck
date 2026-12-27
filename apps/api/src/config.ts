import { z } from 'zod';

const ConfigSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  HOST: z.string().min(1).default('0.0.0.0'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  DATABASE_URL: z.string().url(),
  OWNER_EMAILS: z.string().default(''),
  // Account emails are off until all three are set.
  BREVO_API_KEY: z.string().default(''),
  MAIL_FROM: z.string().default(''),
  WEB_URL: z.string().default(''),
  CRON_SECRET: z.string().default(''),
});

export type AppConfig = z.infer<typeof ConfigSchema>;

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const parsed = ConfigSchema.safeParse(env);
  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => ({
      path: issue.path.join('.'),
      code: issue.code,
    }));
    throw new Error('Invalid application configuration: ' + JSON.stringify(details));
  }
  return parsed.data;
}
