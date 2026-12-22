import { useEffect, useRef } from 'react'
import type { AppInfo, AppSettings } from '../../../shared/api'

export const useVerifyRecording = (input: {
  info: AppInfo | null
  settings: AppSettings | null
  previewReady: boolean
  recording: boolean
  busy: boolean
  chooseSource: (sourceId: string | null) => Promise<void>
  startRecording: () => Promise<void>
  stopRecording: () => Promise<void>
}): void => {
  const phase = useRef<'idle' | 'choosing' | 'recording' | 'done'>('idle')
  const { info, settings, previewReady, recording, busy, chooseSource, startRecording, stopRecording } = input

  useEffect(() => {
    if (!info?.verify || !settings || phase.current !== 'idle') return
    phase.current = 'choosing'
    void chooseSource(null)
  }, [chooseSource, info?.verify, settings])

  useEffect(() => {
    if (!info?.verify || phase.current !== 'choosing' || !previewReady || recording || busy) return
    phase.current = 'recording'
    const timer = window.setTimeout(() => {
      void startRecording()
    }, 400)
    return () => {
      window.clearTimeout(timer)
    }
  }, [busy, info?.verify, previewReady, recording, startRecording])

  useEffect(() => {
    if (!info?.verify || phase.current !== 'recording' || !recording) return
    const timer = window.setTimeout(() => {
      phase.current = 'done'
      void stopRecording()
    }, 4000)
    return () => {
      window.clearTimeout(timer)
    }
  }, [info?.verify, recording, stopRecording])
}
