import { useEffect, useState } from 'react'
import { Button } from 'react-aria-components'
import { useTranslation } from 'react-i18next'

const ControlIcon = ({ name }: { name: 'minimize' | 'maximize' | 'restore' | 'close' }) => {
  if (name === 'minimize') {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d="M3 8h10" />
      </svg>
    )
  }
  if (name === 'maximize') {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <rect x="3.5" y="3.5" width="9" height="9" rx="1" />
      </svg>
    )
  }
  if (name === 'restore') {
    return (
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d="M5.5 5.5h7v7h-7z" />
        <path d="M3.5 10.5v-7h7" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M4 4l8 8M12 4l-8 8" />
    </svg>
  )
}

export const WindowTitlebar = ({ platform }: { platform: 'linux' | 'win32' | 'darwin' }) => {
  const { t } = useTranslation()
  const [maximized, setMaximized] = useState(false)

  useEffect(() => {
    if (platform !== 'linux') return
    const sync = () => {
      void window.recorder.isWindowMaximized().then(setMaximized)
    }
    sync()
    window.addEventListener('resize', sync)
    return () => {
      window.removeEventListener('resize', sync)
    }
  }, [platform])

  if (platform !== 'linux') return null

  return (
    <header
      className="titlebar"
      onDoubleClick={(event) => {
        if (event.target instanceof Element && event.target.closest('.window-controls')) return
        void window.recorder.toggleMaximizeWindow().then(setMaximized)
      }}
    >
      <p className="titlebar-title">{t('appName')}</p>
      <div className="window-controls">
        <Button
          className="react-aria-Button window-control"
          aria-label={t('minimize')}
          onPress={() => {
            void window.recorder.minimizeWindow()
          }}
        >
          <ControlIcon name="minimize" />
        </Button>
        <Button
          className="react-aria-Button window-control"
          aria-label={maximized ? t('restore') : t('maximize')}
          onPress={() => {
            void window.recorder.toggleMaximizeWindow().then(setMaximized)
          }}
        >
          <ControlIcon name={maximized ? 'restore' : 'maximize'} />
        </Button>
        <Button
          className="react-aria-Button window-control close"
          aria-label={t('closeWindow')}
          onPress={() => {
            void window.recorder.closeWindow()
          }}
        >
          <ControlIcon name="close" />
        </Button>
      </div>
    </header>
  )
}
