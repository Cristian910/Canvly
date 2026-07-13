import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'

const LOCALE_MAP: Record<string, string> = {
  es: 'es-AR',
  en: 'en-US',
}

export function useLocale() {
  const { i18n } = useTranslation()
  const locale = i18n.language
  const intlLocale = LOCALE_MAP[locale] ?? locale

  const formatDate = useCallback(
    (isoDate: string, options?: Intl.DateTimeFormatOptions) => {
      return new Intl.DateTimeFormat(intlLocale, {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        ...options,
      }).format(new Date(isoDate))
    },
    [intlLocale]
  )

  const formatDateShort = useCallback(
    (isoDate: string) => {
      return new Intl.DateTimeFormat(intlLocale, {
        day: 'numeric',
        month: 'short',
      }).format(new Date(isoDate))
    },
    [intlLocale]
  )

  const formatCurrency = useCallback(
    (amount: number, currency: string) => {
      return new Intl.NumberFormat(intlLocale, {
        style: 'currency',
        currency,
        minimumFractionDigits: 0,
      }).format(amount)
    },
    [intlLocale]
  )

  const changeLocale = useCallback(
    (newLocale: string) => {
      void i18n.changeLanguage(newLocale)
      localStorage.setItem('canvly-locale', newLocale)
    },
    [i18n]
  )

  return { locale, intlLocale, formatDate, formatDateShort, formatCurrency, changeLocale }
}
