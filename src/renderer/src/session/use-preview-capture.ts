import { useCallback, useEffect, useRef, useState } from 'react'
import type { AppSettings } from '../../../shared/api'
import { AudioMixer, listMicrophones } from '../recorder/audio-mixer'
import { useSessionBootstrap } from './use-session-bootstrap'

function micPatch(patch: Partial<AppSettings>): boolean {
  return 'micEnabled' in patch || 'micDeviceId' in patch || 'echoCancellation' in patch
}

export function usePreviewCapture() {
  const previewRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const endSourceRef = useRef<() => Promise<void>>(() => Promise.resolve())
  const [mixer] = useState(() => new AudioMixer())
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [microphones, setMicrophones] = useState<MediaDeviceInfo[]>([])
  const [previewReady, setPreviewReady] = useState(false)
  const [warning, setWarning] = useState<string | null>(null)
  const [savedPath, setSavedPath] = useState<string | null>(null)
  const [status, setStatus] = useState('Choose what to record')
  const [busy, setBusy] = useState(false)

  const stopPreview = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => {
      track.stop()
    })
    streamRef.current = null
    if (previewRef.current) previewRef.current.srcObject = null
    setPreviewReady(false)
    void mixer.setDesktopTrack(null)
  }, [mixer])

  const refreshMicrophones = useCallback(async () => {
    setMicrophones(await listMicrophones())
  }, [])

  const syncMicrophone = useCallback(
    async (next: AppSettings) => {
      if (!next.micEnabled) {
        mixer.stopMicrophone()
        return
      }
      try {
        const stream = await mixer.setMicrophone(next.micDeviceId, next.echoCancellation)
        const track = stream.getAudioTracks().at(0)
        if (!track) throw new Error('The selected microphone did not provide audio')
        track.addEventListener('ended', () => {
          setWarning('The microphone was disconnected. Recording continues without it.')
          mixer.stopMicrophone()
        })
        await refreshMicrophones()
      } catch (error) {
        mixer.stopMicrophone()
        setWarning(error instanceof Error ? error.message : 'Could not open the microphone')
      }
    },
    [mixer, refreshMicrophones]
  )

  const session = useSessionBootstrap(mixer, stopPreview, (next) => {
    void syncMicrophone(next)
  })

  const persist = useCallback(
    async (patch: Partial<AppSettings>) => {
      const next = await session.persist(patch)
      if (micPatch(patch)) await syncMicrophone(next)
      return next
    },
    [session, syncMicrophone]
  )

  const attachStream = useCallback(
    async (stream: MediaStream) => {
      stopPreview()
      streamRef.current = stream
      const video = stream.getVideoTracks().at(0)
      if (!video) throw new Error('No video source was shared')
      video.addEventListener('ended', () => {
        void (async () => {
          await endSourceRef.current()
          stopPreview()
          setStatus('Sharing stopped')
        })()
      })
      const preview = previewRef.current
      if (preview) {
        preview.srcObject = new MediaStream([video])
        await preview.play().catch(() => undefined)
      }
      const desktopTrack = stream.getAudioTracks().at(0) ?? null
      if (desktopTrack) await mixer.setDesktopTrack(desktopTrack)
      else if (session.settings?.desktopEnabled) setWarning('Desktop audio was not available for this source.')
      setPreviewReady(true)
      setStatus(video.label || 'Source ready')
    },
    [mixer, session.settings?.desktopEnabled, stopPreview]
  )

  const { settings, info } = session

  const chooseSource = useCallback(
    async (sourceId: string | null) => {
      if (!settings || !info) return
      setWarning(null)
      setSavedPath(null)
      setBusy(true)
      try {
        await window.recorder.prepareCapture({
          sourceId,
          desktopAudio: settings.desktopEnabled && info.desktopAudio === 'loopback'
        })
        const stream = await navigator.mediaDevices.getDisplayMedia({
          video: { frameRate: settings.fps },
          audio:
            settings.desktopEnabled && info.desktopAudio === 'loopback'
              ? { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
              : false
        })
        setSelectedId(sourceId)
        await attachStream(stream)
      } catch (error) {
        const name = error instanceof DOMException ? error.name : ''
        if (name === 'AbortError' || name === 'NotAllowedError') setStatus('Source selection cancelled')
        else setWarning(error instanceof Error ? error.message : 'Could not start capture')
      } finally {
        setBusy(false)
      }
    },
    [attachStream, info, settings]
  )

  useEffect(() => {
    const refresh = () => {
      void refreshMicrophones()
    }
    navigator.mediaDevices.addEventListener('devicechange', refresh)
    return () => {
      navigator.mediaDevices.removeEventListener('devicechange', refresh)
    }
  }, [refreshMicrophones])

  return {
    previewRef,
    mixer,
    streamRef,
    endSourceRef,
    selectedId,
    microphones,
    previewReady,
    warning,
    savedPath,
    status,
    busy,
    setWarning,
    setSavedPath,
    setStatus,
    setBusy,
    chooseSource,
    ...session,
    persist
  }
}
