import { useEffect, useMemo } from 'react'
import { Button } from 'react-aria-components'
import { AudioPanel } from './components/audio-panel'
import { QualityPanel } from './components/quality-panel'
import { SourcePanel } from './components/source-panel'
import { Stage } from './components/stage'
import { usePreviewCapture } from './session/use-preview-capture'
import { useRecordingSession } from './session/use-recording-session'

function platformName(platform: string | undefined): 'linux' | 'win32' | 'darwin' {
  if (platform === 'win32' || platform === 'darwin') return platform
  return 'linux'
}

export function App() {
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
      return preview.previewReady ? 'Screen or window selected' : 'No source selected'
    }
    return preview.sources.find((source) => source.id === preview.selectedId)?.name ?? 'No source selected'
  }, [preview.info?.usesSystemPicker, preview.previewReady, preview.selectedId, preview.sources])

  const platform = platformName(preview.info?.platform)

  useEffect(() => {
    document.documentElement.dataset.platform = platform
  }, [platform])

  if (!preview.settings || !preview.info) {
    return (
      <main className="shell" data-platform={platform}>
        Loading…
      </main>
    )
  }

  return (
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
            Saved {preview.savedPath}{' '}
            <Button
              onPress={() => {
                void window.recorder.revealFile(preview.savedPath ?? '')
              }}
            >
              Show in folder
            </Button>
          </p>
        )}
      </aside>
    </main>
  )
}
