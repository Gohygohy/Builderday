import { Link } from 'react-router'
import { SearchX } from 'lucide-react'
import { EmptyState } from '@/components/ui/EmptyState'
import { useI18n } from '@/i18n/useI18n'

export function NotFoundPage() {
  const { t } = useI18n()
  return (
    <EmptyState
      icon={SearchX}
      title={t('notFound.title')}
      text={t('notFound.text')}
      action={
        <Link to="/" className="inline-flex h-11 items-center rounded-xl bg-brand-700 px-4 text-sm font-medium text-white hover:bg-brand-800">
          {t('notFound.back')}
        </Link>
      }
    />
  )
}
