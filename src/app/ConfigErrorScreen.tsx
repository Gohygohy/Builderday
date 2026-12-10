import { AlertTriangle } from 'lucide-react'
import { useI18n } from '@/i18n/useI18n'

export function ConfigErrorScreen({ missing }: { missing: string[] }) {
  const { t } = useI18n()
  return (
    <div className="grid min-h-dvh place-items-center p-6">
      <div className="max-w-md rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-900">
        <AlertTriangle className="mb-3 size-6" aria-hidden />
        <h1 className="text-lg font-semibold">{t('config.title')}</h1>
        <p className="mt-2 text-sm">{t('config.text')}</p>
        <ul className="mt-2 list-disc ps-5 font-mono text-sm" dir="ltr">
          {missing.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
        <p className="mt-3 text-sm">{t('config.hint')}</p>
      </div>
    </div>
  )
}
