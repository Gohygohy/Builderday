import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { readEnv } from './env'

let client: SupabaseClient | null = null

/** Single browser client (anon key only). Throws if env is not configured. */
export function getSupabase(): SupabaseClient {
  if (client) return client
  const result = readEnv()
  if (!result.ok) throw new Error(`Missing env: ${result.missing.join(', ')}`)
  client = createClient(result.env.supabaseUrl, result.env.supabaseAnonKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  })
  return client
}

/** Lightweight connectivity check against the Auth health endpoint. */
export async function checkSupabaseConnection(): Promise<boolean> {
  const result = readEnv()
  if (!result.ok) return false
  try {
    const res = await fetch(`${result.env.supabaseUrl}/auth/v1/health`, {
      headers: { apikey: result.env.supabaseAnonKey },
    })
    return res.ok
  } catch {
    return false
  }
}
