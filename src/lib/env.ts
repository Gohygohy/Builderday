import { z } from 'zod'

const envSchema = z.object({
  VITE_SUPABASE_URL: z.string().url(),
  VITE_SUPABASE_ANON_KEY: z.string().min(20),
})

export type AppEnv = { supabaseUrl: string; supabaseAnonKey: string }

export type EnvResult = { ok: true; env: AppEnv } | { ok: false; missing: string[] }

/** Validates public env vars. Never reads anything that is not VITE_-prefixed. */
export function readEnv(source: Record<string, unknown> = import.meta.env): EnvResult {
  const parsed = envSchema.safeParse(source)
  if (!parsed.success) {
    return { ok: false, missing: [...new Set(parsed.error.issues.map((i) => String(i.path[0])))] }
  }
  return {
    ok: true,
    env: { supabaseUrl: parsed.data.VITE_SUPABASE_URL, supabaseAnonKey: parsed.data.VITE_SUPABASE_ANON_KEY },
  }
}
