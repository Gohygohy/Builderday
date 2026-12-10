import { readEnv } from './env'

describe('readEnv', () => {
  it('reports missing variables', () => {
    const r = readEnv({})
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.missing.sort()).toEqual(['VITE_SUPABASE_ANON_KEY', 'VITE_SUPABASE_URL'])
  })
  it('rejects an invalid URL', () => {
    const r = readEnv({ VITE_SUPABASE_URL: 'not-a-url', VITE_SUPABASE_ANON_KEY: 'x'.repeat(40) })
    expect(r).toEqual({ ok: false, missing: ['VITE_SUPABASE_URL'] })
  })
  it('accepts valid values', () => {
    const r = readEnv({ VITE_SUPABASE_URL: 'https://abc.supabase.co', VITE_SUPABASE_ANON_KEY: 'x'.repeat(40) })
    expect(r.ok).toBe(true)
  })
})
