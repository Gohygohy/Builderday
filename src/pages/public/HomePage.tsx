import { Bell, MapPin, Scale, Search } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { useI18n } from '@/i18n/useI18n'

export function HomePage() {
  const { t } = useI18n()
  const steps = [
    { icon: Search, title: t('home.step1Title'), text: t('home.step1Text') },
    { icon: Scale, title: t('home.step2Title'), text: t('home.step2Text') },
    { icon: Bell, title: t('home.step3Title'), text: t('home.step3Text') },
  ]
  return (
    <div className="mx-auto max-w-3xl px-4">
      <section className="pt-8 pb-10 sm:pt-16">
        <h1 className="text-2xl font-bold leading-tight sm:text-4xl">{t('home.title')}</h1>
        <p className="mt-3 text-muted sm:text-lg">{t('home.subtitle')}</p>

        {/* Search box UI only. Autocomplete is wired in Phase 4. */}
        <form role="search" className="mt-6" onSubmit={(e) => e.preventDefault()}>
          <label htmlFor="medicine-search" className="sr-only">
            {t('home.searchLabel')}
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
            <input
              id="medicine-search"
              type="search"
              autoComplete="off"
              placeholder={t('home.searchPlaceholder')}
              className="h-14 w-full rounded-2xl border border-line bg-white ps-12 pe-4 text-base shadow-card focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-100"
            />
          </div>
        </form>

        <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-muted">
          <MapPin className="size-4" aria-hidden />
          {t('location.notSet')}
        </p>
      </section>

      <section className="pb-16" aria-labelledby="how-title">
        <h2 id="how-title" className="mb-4 text-lg font-semibold">
          {t('home.howTitle')}
        </h2>
        <ol className="grid gap-3 sm:grid-cols-3">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <li key={title}>
              <Card className="h-full p-4">
                <div className="mb-3 flex items-center gap-2">
                  <span className="grid size-9 place-items-center rounded-xl bg-brand-50 text-brand-700">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="text-xs font-semibold text-muted">{i + 1}</span>
                </div>
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-muted">{text}</p>
              </Card>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
