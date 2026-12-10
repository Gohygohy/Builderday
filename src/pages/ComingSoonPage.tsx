import { Construction } from 'lucide-react'
import { EmptyState } from '@/components/ui/EmptyState'
import { useI18n } from '@/i18n/useI18n'

/** Explicit placeholder for routes whose phase is not built yet (never pretends to work). */
export function ComingSoonPage({ title }: { title: string }) {
  const { t } = useI18n()
  return <EmptyState icon={Construction} title={title} text={t('comingSoon')} />
}
