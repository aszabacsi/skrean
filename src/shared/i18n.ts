import i18n from 'i18next'
import { en } from './messages-en'

export type MessageKey = keyof typeof en

const catalogs: Record<string, typeof en> = { en }

const resolveLanguage = (locale: string): string => {
  const language = locale.trim().toLowerCase().split(/[-_]/)[0] ?? 'en'
  return language in catalogs ? language : 'en'
}

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation'
    resources: {
      translation: typeof en
    }
    returnNull: false
  }
}

export const initI18n = (): void => {
  if (i18n.isInitialized || i18n.isInitializing) return
  void i18n.init({
    lng: 'en',
    fallbackLng: 'en',
    resources: {
      en: { translation: en }
    },
    interpolation: { escapeValue: false },
    returnNull: false
  })
}

export const setLocale = (locale: string): void => {
  initI18n()
  const language = resolveLanguage(locale)
  if (i18n.resolvedLanguage === language || i18n.language === language) return
  void i18n.changeLanguage(language)
}

export const t = (key: MessageKey, values?: Record<string, string>): string => {
  const catalog = catalogs[i18n.resolvedLanguage ?? 'en'] ?? en
  const template = catalog[key]
  if (!values) return template
  return template.replace(/\{\{(\w+)\}\}/g, (_match, name: string) => values[name] ?? '')
}

export { i18n }
