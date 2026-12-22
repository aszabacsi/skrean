import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import type { AppInfo, AppSettings } from '../../../shared/api'
import { t } from '../../../shared/i18n'
import type { AudioMixer } from '../recorder/audio-mixer'
import { ScreenRecorder } from '../recorder/recorder'
import { useVerifyRecording } from './use-verify-recording'

export const useRecordingSession = (input: {
  mixer: AudioMixer
  settings: AppSettings | null
  info: AppInfo | null
  previewReady: boolean
  busy: boolean
  streamRef: RefObject<MediaStream | null>
  endSourceRef: RefObject<() => Promise<void>>
  chooseSource: (sourceId: string | null) => Promise<void>
  setBusy: (busy: boolean) => void
  setWarning: (message: string | null) => void
  setSavedPath: (path: string | null) => void
  setStatus: (status: string) => void
}) => {
  const recorderRef = useRef<ScreenRecorder | null>(null)
  const startedAt = useRef(0)
  const accumulated = useRef(0)
  const [recording, setRecording] = useState(false)
  const [paused, setPaused] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [levels, setLevels] = useState({ desktop: 0, mic: 0 })
  const { mixer, settings, streamRef, endSourceRef, setBusy, setWarning, setSavedPath, setStatus } = input

  const stopRecording = useCallback(async () => {
    const recorder = recorderRef.current
    if (!recorder) return
    setBusy(true)
    const path = await recorder.stop()
    recorderRef.current = null
    setRecording(false)
    setPaused(false)
    if (path) {
      setSavedPath(path)
      setStatus(t('recordingSaved'))
    }
    setBusy(false)
  }, [setBusy, setSavedPath, setStatus])

  useEffect(() => {
    endSourceRef.current = async () => {
      const recorder = recorderRef.current
      if (!recorder || recorder.state === 'idle') return
      const path = await recorder.stop(t('sharedSourceClosed'))
      setRecording(false)
      setPaused(false)
      if (path) setSavedPath(path)
    }
  }, [endSourceRef, setSavedPath])

  const startRecording = useCallback(async () => {
    const video = streamRef.current?.getVideoTracks()[0]
    if (!video || !settings) return
    setBusy(true)
    setWarning(null)
    setSavedPath(null)
    const recorder = new ScreenRecorder({
      onWarning: setWarning,
      onStopped: setStatus
    })
    recorderRef.current = recorder
    try {
      await mixer.ensure()
      await recorder.start({
        videoTrack: video,
        audioTrack: mixer.mixedTrack(),
        fps: settings.fps,
        quality: settings.quality
      })
      accumulated.current = 0
      startedAt.current = performance.now()
      setElapsed(0)
      setRecording(true)
      setPaused(false)
      setStatus(t('recording'))
    } catch (error) {
      recorderRef.current = null
      setWarning(error instanceof Error ? error.message : t('couldNotStartRecording'))
    } finally {
      setBusy(false)
    }
  }, [mixer, setBusy, setSavedPath, setStatus, setWarning, settings, streamRef])

  const togglePause = useCallback(() => {
    const recorder = recorderRef.current
    if (!recorder) return
    if (paused) {
      recorder.resume()
      startedAt.current = performance.now()
      setPaused(false)
      setStatus(t('recording'))
      return
    }
    recorder.pause()
    accumulated.current += performance.now() - startedAt.current
    setPaused(true)
    setStatus(t('paused'))
  }, [paused, setStatus])

  useEffect(() => {
    let frame = 0
    const tick = () => {
      setLevels(mixer.levels())
      if (recording && !paused) setElapsed(accumulated.current + (performance.now() - startedAt.current))
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
    }
  }, [mixer, paused, recording])

  useVerifyRecording({
    info: input.info,
    settings,
    previewReady: input.previewReady,
    recording,
    busy: input.busy,
    chooseSource: input.chooseSource,
    startRecording,
    stopRecording
  })

  return { recording, paused, elapsed, levels, startRecording, stopRecording, togglePause }
}
