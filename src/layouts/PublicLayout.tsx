import { Link, Outlet } from 'react-router'
import { Logo } from '@/components/Logo'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'
import { useI18n } from '@/i18n/useI18n'

export function PublicLayout() {
  const { t } = useI18n()
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b border-line/70 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4">
          <Logo />
          <nav className="flex items-center gap-1">
            <LanguageSwitcher />
            <Link to="/login" className="inline-flex h-9 items-center rounded-xl bg-brand-700 px-3 text-sm font-medium text-white hover:bg-brand-800">
              {t('nav.login')}
            </Link>
          </nav>
        </div>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-line/70 py-6 text-center text-xs text-muted">
        <p className="mx-auto max-w-xl px-4">{t('disclaimer.confirmWithPharmacy')}</p>
      </footer>
    </div>
  )
}
