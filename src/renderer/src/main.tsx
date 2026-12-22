import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { t } from '../../shared/i18n'
import { App } from './app'
import './i18n'
import './styles.css'
import './theme-linux.css'
import './theme-windows.css'
import './theme-macos.css'

const root = document.getElementById('root')
if (!root) throw new Error(t('missingRoot'))

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>
)
