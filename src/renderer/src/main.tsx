import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { I18nextProvider } from 'react-i18next'
import { i18n } from './i18n'
import { t } from '../../shared/i18n'
import { App } from './app'
import './styles.css'
import './panel.css'
import './stage.css'
import './titlebar.css'
import './theme-linux.css'
import './theme-windows.css'
import './theme-macos.css'

const root = document.getElementById('root')
if (!root) throw new Error(t('missingRoot'))

createRoot(root).render(
  <StrictMode>
    <I18nextProvider i18n={i18n}>
      <App />
    </I18nextProvider>
  </StrictMode>
)
