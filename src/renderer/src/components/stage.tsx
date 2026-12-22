import type { RefObject } from 'react'
import { Button } from 'react-aria-components'
import { formatElapsed } from '../format-elapsed'

interface StageProps {
  previewRef: RefObject<HTMLVideoElement | null>
  sourceLabel: string
  previewReady: boolean
  recording: boolean
  paused: boolean
  busy: boolean
  elapsed: number
  status: string
  onStart: () => void
  onTogglePause: () => void
  onStop: () => void
}

export function Stage({
  previewRef,
  sourceLabel,
  previewReady,
  recording,
  paused,
  busy,
  elapsed,
  status,
  onStart,
  onTogglePause,
  onStop
}: StageProps) {
  return (
    <section className="stage">
      <header className="topbar">
        <div>
          <p className="eyebrow">Screen Recorder</p>
          <h1>{sourceLabel}</h1>
        </div>
        <div className={`badge ${recording ? 'live' : ''}`}>
          {recording ? (paused ? 'Paused' : 'Recording') : 'Ready'}
        </div>
      </header>

      <div className="preview">
        <video ref={previewRef} muted playsInline />
        {!previewReady && <p>Preview appears after you choose a display or window.</p>}
      </div>

      <footer className="transport">
        <div className="clock">{formatElapsed(elapsed)}</div>
        <div className="buttons">
          {!recording ? (
            <Button className="react-aria-Button record" isDisabled={!previewReady || busy} onPress={onStart}>
              Start recording
            </Button>
          ) : (
            <>
              <Button isDisabled={busy} onPress={onTogglePause}>
                {paused ? 'Resume' : 'Pause'}
              </Button>
              <Button className="react-aria-Button stop" isDisabled={busy} onPress={onStop}>
                Stop
              </Button>
            </>
          )}
        </div>
        <p className="status">{status}</p>
      </footer>
    </section>
  )
}
