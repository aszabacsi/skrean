import { useEffect, useMemo } from 'react'
import { I18nProvider } from 'react-aria-components'
import { useTranslation } from 'react-i18next'
import { DesktopAudioPanel } from './components/desktop-audio-panel'
import { MicrophonePanel } from './components/microphone-panel'
import { OutputPanel } from './components/output-panel'
import { AdvancedPanel } from './components/advanced-panel'
import { QualityPanel } from './components/quality-panel'
import { RecentPanel } from './components/recent-panel'
import { SourcePanel } from './components/source-panel'
import { Stage } from './components/stage'
import { WindowTitlebar } from './components/window-titlebar'
import { classNames } from './class-names'
import { setLocale, t as translate } from '../../shared/i18n'
import { usePreviewCapture } from './session/use-preview-capture'
import { useRecordingSession } from './session/use-recording-session'
import styles from './app.module.css'

const platformName = (platform: string | undefined): 'linux' | 'win32' | 'darwin' => {
  if (platform === 'win32' || platform === 'darwin') return platform
  return 'linux'
}

export const App = () => {
  const { t, i18n } = useTranslation()
  const preview = usePreviewCapture()
  const recording = useRecordingSession({
    mixer: preview.mixer,
    settings: preview.settings,
    info: preview.info,
    previewReady: preview.previewReady,
    busy: preview.busy,
    streamRef: preview.streamRef,
    endSourceRef: preview.endSourceRef,
    chooseSource: preview.chooseSource,
    setBusy: preview.setBusy,
    setWarning: preview.setWarning,
    setSavedPath: preview.setSavedPath,
    setStatus: preview.setStatus
  })

  const sourceLabel = useMemo(() => {
    if (preview.info?.usesSystemPicker) {
      return preview.previewReady ? t('screenOrWindowSelected') : t('noSourceSelected')
    }
    return preview.sources.find((source) => source.id === preview.selectedId)?.name ?? t('noSourceSelected')
  }, [preview.info?.usesSystemPicker, preview.previewReady, preview.selectedId, preview.sources, t])

  const platform = platformName(preview.info?.platform)
  const locale = preview.info?.locale ?? i18n.language
  const shellClass = classNames(styles.shell, platform === 'linux' && styles.withTitlebar)

  useEffect(() => {
    document.documentElement.dataset.platform = platform
  }, [platform])

  useEffect(() => {
    setLocale(locale)
    document.documentElement.lang = locale
    document.title = translate('appName')
  }, [locale])

  if (!preview.settings || !preview.info) {
    return (
      <I18nProvider locale={locale}>
        <main className={shellClass} data-platform={platform}>
          <WindowTitlebar platform={platform} />
          {t('loading')}
        </main>
      </I18nProvider>
    )
  }

  return (
    <I18nProvider locale={locale}>
      <main className={shellClass} data-platform={platform}>
        <WindowTitlebar platform={platform} />
        <Stage
          belowTitlebar={platform === 'linux'}
          previewRef={preview.previewRef}
          sourceLabel={sourceLabel}
          previewReady={preview.previewReady}
          recording={recording.recording}
          paused={recording.paused}
          busy={preview.busy}
          elapsed={recording.elapsed}
          status={preview.status}
          usesSystemPicker={preview.info.usesSystemPicker}
          sources={preview.sources}
          selectedId={preview.selectedId}
          onChoose={(sourceId) => {
            void preview.chooseSource(sourceId)
          }}
          onRefresh={() => {
            void preview.refreshSources()
          }}
          onStart={() => {
            void recording.startRecording()
          }}
          onTogglePause={recording.togglePause}
          onStop={() => {
            void recording.stopRecording()
          }}
        />

        <aside className={styles.panel}>
          {preview.warning && (
            <div className={styles.status}>
              <p className={styles.warning}>{preview.warning}</p>
            </div>
          )}
          <SourcePanel
            usesSystemPicker={preview.info.usesSystemPicker}
            previewReady={preview.previewReady}
            sources={preview.sources}
            selectedId={preview.selectedId}
            busy={preview.busy}
            recording={recording.recording}
            onChoose={(sourceId) => {
              void preview.chooseSource(sourceId)
            }}
            onRefresh={() => {
              void preview.refreshSources()
            }}
          />
          <DesktopAudioPanel
            settings={preview.settings}
            info={preview.info}
            mixer={preview.mixer}
            level={recording.levels.desktop}
            recording={recording.recording}
            persist={preview.persist}
          />
          <MicrophonePanel
            settings={preview.settings}
            mixer={preview.mixer}
            microphones={preview.microphones}
            level={recording.levels.mic}
            recording={recording.recording}
            persist={preview.persist}
          />
          <QualityPanel settings={preview.settings} recording={recording.recording} persist={preview.persist} />
          <AdvancedPanel settings={preview.settings} recording={recording.recording} persist={preview.persist} />
          <OutputPanel settings={preview.settings} recording={recording.recording} persist={preview.persist} />
          <RecentPanel outputDir={preview.settings.outputDir} savedPath={preview.savedPath} />
        </aside>
      </main>
    </I18nProvider>
  )
}
