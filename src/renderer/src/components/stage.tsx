import type { RefObject } from 'react'
import { Button } from 'react-aria-components'
import { useTranslation } from 'react-i18next'
import type { CaptureSource } from '../../../shared/api'
import { classNames } from '../class-names'
import { formatElapsed } from '../format-elapsed'
import { PreviewEmpty } from './preview-empty'
import styles from './stage.module.css'

interface StageProps {
  belowTitlebar: boolean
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
  belowTitlebar,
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
    <section className={classNames(styles.stage, belowTitlebar && styles.belowTitlebar)}>
      <header className={styles.topbar}>
        <div>
          <p className={styles.eyebrow}>{t('appName')}</p>
          <h1>{sourceLabel}</h1>
        </div>
        <div className={classNames(styles.badge, recording && styles.live)}>
          {recording ? (paused ? t('paused') : t('recording')) : t('ready')}
        </div>
      </header>

      <div className={styles.preview}>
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

      <footer className={styles.transport}>
        <div className={styles.clock}>{formatElapsed(elapsed)}</div>
        <div className={styles.buttons}>
          {!recording ? (
            <Button
              className={classNames('react-aria-Button', styles.record)}
              isDisabled={!previewReady || busy}
              onPress={onStart}
            >
              {t('startRecording')}
            </Button>
          ) : (
            <>
              <Button isDisabled={busy} onPress={onTogglePause}>
                {paused ? t('resume') : t('pause')}
              </Button>
              <Button className={classNames('react-aria-Button', styles.stop)} isDisabled={busy} onPress={onStop}>
                {t('stop')}
              </Button>
            </>
          )}
        </div>
        <p className={styles.status}>{status}</p>
      </footer>
    </section>
  )
}
