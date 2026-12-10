import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { I18nProvider } from './I18nProvider'
import { useI18n } from './useI18n'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'
import { ar } from './ar'
import { fr } from './fr'

function Probe() {
  const { t } = useI18n()
  return <h1>{t('home.title')}</h1>
}

function keys(obj: object, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([k, v]) => (typeof v === 'string' ? [prefix + k] : keys(v as object, `${prefix}${k}.`)))
}

describe('i18n', () => {
  it('defaults to Arabic with RTL', () => {
    render(<I18nProvider><Probe /></I18nProvider>)
    expect(screen.getByRole('heading')).toHaveTextContent(ar.home.title)
    expect(document.documentElement.dir).toBe('rtl')
    expect(document.documentElement.lang).toBe('ar')
  })

  it('switches to French LTR and persists the choice', async () => {
    render(<I18nProvider><Probe /><LanguageSwitcher /></I18nProvider>)
    await userEvent.click(screen.getByRole('button'))
    expect(screen.getByRole('heading')).toHaveTextContent(fr.home.title)
    expect(document.documentElement.dir).toBe('ltr')
    expect(localStorage.getItem('mf.lang')).toBe('fr')
  })

  it('has identical, non-empty keys in both dictionaries', () => {
    expect(keys(ar).sort()).toEqual(keys(fr).sort())
    for (const k of keys(ar)) {
      const value = k.split('.').reduce<unknown>((o, p) => (o as Record<string, unknown>)[p], ar)
      expect(String(value).trim().length, k).toBeGreaterThan(0)
    }
  })
})
