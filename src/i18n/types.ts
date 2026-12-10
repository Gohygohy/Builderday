export type Language = 'ar' | 'fr'

export const LANGUAGES: Record<Language, { label: string; dir: 'rtl' | 'ltr'; locale: string }> = {
  ar: { label: 'العربية', dir: 'rtl', locale: 'ar-MR-u-nu-latn' },
  fr: { label: 'Français', dir: 'ltr', locale: 'fr-MR' },
}

type Leaves<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? `${P}${K}` : Leaves<T[K], `${P}${K}.`>
}[keyof T & string]

export type MessageKey<T> = Leaves<T>
