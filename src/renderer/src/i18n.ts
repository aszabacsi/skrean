import { initReactI18next } from 'react-i18next'
import { i18n, setLocale } from '../../shared/i18n'

i18n.use(initReactI18next)
setLocale(navigator.language)

export { i18n, setLocale }
