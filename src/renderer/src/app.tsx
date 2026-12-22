import { useEffect, useMemo } from 'react'
import { Button, I18nProvider } from 'react-aria-components'
import { useTranslation } from 'react-i18next'
import { AudioPanel } from './components/audio-panel'
import { QualityPanel } from './components/quality-panel'
import { SourcePanel } from './components/source-panel'
import { Stage } from './components/stage'
import { setLocale, t as translate } from '../../shared/i18n'
import { usePreviewCapture } from './session/use-preview-capture'
import { useRecordingSession } from './session/use-recording-session'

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
        <main className="shell" data-platform={platform}>
          {t('loading')}
        </main>
      </I18nProvider>
    )
  }

  return (
    <I18nProvider locale={locale}>
      <main className="shell" data-platform={platform}>
        <Stage
          previewRef={preview.previewRef}
          sourceLabel={sourceLabel}
          previewReady={preview.previewReady}
          recording={recording.recording}
          paused={recording.paused}
          busy={preview.busy}
          elapsed={recording.elapsed}
          status={preview.status}
          onStart={() => {
            void recording.startRecording()
          }}
          onTogglePause={recording.togglePause}
          onStop={() => {
            void recording.stopRecording()
          }}
        />

        <aside className="panel">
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
          <AudioPanel
            settings={preview.settings}
            info={preview.info}
            mixer={preview.mixer}
            microphones={preview.microphones}
            levels={recording.levels}
            recording={recording.recording}
            persist={preview.persist}
          />
          <QualityPanel settings={preview.settings} recording={recording.recording} persist={preview.persist} />
          {preview.warning && <p className="warning">{preview.warning}</p>}
          {preview.savedPath && (
            <p className="saved">
              {t('savedPath', { path: preview.savedPath })}{' '}
              <Button
                onPress={() => {
                  void window.recorder.revealFile(preview.savedPath ?? '')
                }}
              >
                {t('showInFolder')}
              </Button>
            </p>
          )}
        </aside>
      </main>
    </I18nProvider>
  )
}
