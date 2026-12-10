import { Link } from 'react-router'
import { Cross } from 'lucide-react'
import { useI18n } from '@/i18n/useI18n'

export function Logo() {
  const { t } = useI18n()
  return (
    <Link to="/" className="inline-flex items-center gap-2 font-semibold text-ink">
      <span className="grid size-8 place-items-center rounded-lg bg-brand-700 text-white">
        <Cross className="size-4" aria-hidden />
      </span>
      <span>{t('app.name')}</span>
    </Link>
  )
}
