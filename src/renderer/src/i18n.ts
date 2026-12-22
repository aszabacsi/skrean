import { initReactI18next } from 'react-i18next'
import { i18n, initI18n, setLocale } from '../../shared/i18n'

i18n.use(initReactI18next)
initI18n()
setLocale(navigator.language)

export { i18n, setLocale }
