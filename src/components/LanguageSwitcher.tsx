import { Languages } from 'lucide-react'
import { useI18n } from '@/i18n/useI18n'
import { LANGUAGES, type Language } from '@/i18n/types'

/** Toggles between Arabic and French; shows the *other* language's name. */
export function LanguageSwitcher({ className = '' }: { className?: string }) {
  const { lang, setLang, t } = useI18n()
  const next: Language = lang === 'ar' ? 'fr' : 'ar'
  return (
    <button
      type="button"
      onClick={() => setLang(next)}
      lang={next}
      aria-label={`${t('nav.language')}: ${LANGUAGES[next].label}`}
      className={`inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-sm font-medium text-ink hover:bg-slate-100 ${className}`}
    >
      <Languages className="size-4" aria-hidden />
      {LANGUAGES[next].label}
    </button>
  )
}
