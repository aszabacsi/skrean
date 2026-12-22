import type { RefObject } from 'react'
import { Button } from 'react-aria-components'
import { useTranslation } from 'react-i18next'
import type { CaptureSource } from '../../../shared/api'
import { formatElapsed } from '../format-elapsed'
import { PreviewEmpty } from './preview-empty'

interface StageProps {
  previewRef: RefObject<HTMLVideoElement | null>
  sourceLabel: string
  previewReady: boolean
  recording: boolean
  paused: boolean
  busy: boolean
  elapsed: number
  status: string
  usesSystemPicker: boolean
  sources: CaptureSource[]
  selectedId: string | null
  onChoose: (sourceId: string | null) => void
  onRefresh: () => void
  onStart: () => void
  onTogglePause: () => void
  onStop: () => void
}

export const Stage = ({
  previewRef,
  sourceLabel,
  previewReady,
  recording,
  paused,
  busy,
  elapsed,
  status,
  usesSystemPicker,
  sources,
  selectedId,
  onChoose,
  onRefresh,
  onStart,
  onTogglePause,
  onStop
}: StageProps) => {
  const { t } = useTranslation()
  return (
    <section className="stage">
      <header className="topbar">
        <div>
          <p className="eyebrow">{t('appName')}</p>
          <h1>{sourceLabel}</h1>
        </div>
        <div className={`badge ${recording ? 'live' : ''}`}>
          {recording ? (paused ? t('paused') : t('recording')) : t('ready')}
        </div>
      </header>

      <div className="preview">
        <video ref={previewRef} muted playsInline />
        {!previewReady && (
          <PreviewEmpty
            usesSystemPicker={usesSystemPicker}
            sources={sources}
            selectedId={selectedId}
            busy={busy || recording}
            onChoose={onChoose}
            onRefresh={onRefresh}
          />
        )}
      </div>

      <footer className="transport">
        <div className="clock">{formatElapsed(elapsed)}</div>
        <div className="buttons">
          {!recording ? (
            <Button className="react-aria-Button record" isDisabled={!previewReady || busy} onPress={onStart}>
              {t('startRecording')}
            </Button>
          ) : (
            <>
              <Button isDisabled={busy} onPress={onTogglePause}>
                {paused ? t('resume') : t('pause')}
              </Button>
              <Button className="react-aria-Button stop" isDisabled={busy} onPress={onStop}>
                {t('stop')}
              </Button>
            </>
          )}
        </div>
        <p className="status">{status}</p>
      </footer>
    </section>
  )
}
