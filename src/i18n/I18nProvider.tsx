import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ar } from './ar'
import { fr, type Messages } from './fr'
import { LANGUAGES, type Language, type MessageKey } from './types'

const dictionaries: Record<Language, Messages> = { ar, fr }
const STORAGE_KEY = 'mf.lang'

export type TranslateFn = (key: MessageKey<Messages>, params?: Record<string, string | number>) => string

export type I18nContextValue = {
  lang: Language
  dir: 'rtl' | 'ltr'
  locale: string
  setLang: (lang: Language) => void
  t: TranslateFn
}

export const I18nContext = createContext<I18nContextValue | null>(null)

function lookup(dict: Messages, key: string): string | undefined {
  let node: unknown = dict
  for (const part of key.split('.')) {
    if (node && typeof node === 'object' && part in node) node = (node as Record<string, unknown>)[part]
    else return undefined
  }
  return typeof node === 'string' ? node : undefined
}

function initialLanguage(): Language {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'ar' || stored === 'fr') return stored
  } catch {
    /* storage unavailable */
  }
  return 'ar'
}

export function I18nProvider({ children, defaultLang }: { children: ReactNode; defaultLang?: Language }) {
  const [lang, setLangState] = useState<Language>(() => defaultLang ?? initialLanguage())
  const meta = LANGUAGES[lang]

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = meta.dir
  }, [lang, meta.dir])

  const setLang = useCallback((next: Language) => {
    setLangState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      /* ignore */
    }
  }, [])

  const t = useCallback<TranslateFn>(
    (key, params) => {
      const text = lookup(dictionaries[lang], key) ?? lookup(fr, key) ?? key
      if (!params) return text
      return text.replace(/\{(\w+)\}/g, (m, name: string) => (name in params ? String(params[name]) : m))
    },
    [lang],
  )

  const value = useMemo(
    () => ({ lang, dir: meta.dir, locale: meta.locale, setLang, t }),
    [lang, meta.dir, meta.locale, setLang, t],
  )
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
