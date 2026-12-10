import { useState, type ReactNode } from 'react'
import { NavLink, Outlet } from 'react-router'
import { Menu, X, type LucideIcon } from 'lucide-react'
import { Logo } from '@/components/Logo'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'
import { useI18n } from '@/i18n/useI18n'
import { cn } from '@/utils/cn'

export type NavItem = { to: string; label: string; icon: LucideIcon; end?: boolean }

/** Sidebar layout for pharmacy and admin areas. Sidebar collapses to a drawer on mobile. */
export function DashboardLayout({ items, children }: { items: NavItem[]; children?: ReactNode }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)

  const nav = (
    <nav className="flex flex-col gap-1 p-3" aria-label={t('nav.menu')}>
      {items.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={() => setOpen(false)}
          className={({ isActive }) =>
            cn(
              'flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium',
              isActive ? 'bg-brand-50 text-brand-800' : 'text-slate-600 hover:bg-slate-100',
            )
          }
        >
          <Icon className="size-4" aria-hidden />
          {label}
        </NavLink>
      ))}
    </nav>
  )

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_1fr]">
      <aside className="hidden border-e border-line bg-white lg:block">
        <div className="flex h-14 items-center px-4">
          <Logo />
        </div>
        {nav}
      </aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/40" onClick={() => setOpen(false)} aria-hidden />
          <aside className="absolute inset-y-0 start-0 w-64 bg-white shadow-xl">
            <div className="flex h-14 items-center justify-between px-4">
              <Logo />
              <button type="button" onClick={() => setOpen(false)} aria-label={t('nav.closeMenu')} className="rounded-lg p-1.5 hover:bg-slate-100">
                <X className="size-5" aria-hidden />
              </button>
            </div>
            {nav}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-line bg-white/90 px-4 backdrop-blur">
          <button type="button" onClick={() => setOpen(true)} aria-label={t('nav.menu')} className="rounded-lg p-1.5 hover:bg-slate-100 lg:hidden">
            <Menu className="size-5" aria-hidden />
          </button>
          <div className="ms-auto">
            <LanguageSwitcher />
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6">{children ?? <Outlet />}</main>
      </div>
    </div>
  )
}
