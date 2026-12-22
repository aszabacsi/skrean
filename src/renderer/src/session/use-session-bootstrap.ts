import { useCallback, useEffect, useRef, useState } from 'react'
import type { AppInfo, AppSettings, CaptureSource } from '../../../shared/api'
import { setLocale } from '../../../shared/i18n'
import { AudioMixer } from '../recorder/audio-mixer'

export const useSessionBootstrap = (
  mixer: AudioMixer,
  stopPreview: () => void,
  onSettings: (settings: AppSettings) => void
) => {
  const [info, setInfo] = useState<AppInfo | null>(null)
  const [settings, setSettings] = useState<AppSettings | null>(null)
  const [sources, setSources] = useState<CaptureSource[]>([])
  const onSettingsRef = useRef(onSettings)

  useEffect(() => {
    onSettingsRef.current = onSettings
  }, [onSettings])

  const persist = useCallback(async (patch: Partial<AppSettings>) => {
    const next = await window.recorder.updateSettings(patch)
    setSettings(next)
    return next
  }, [])

  const refreshSources = useCallback(async () => {
    setSources(await window.recorder.listSources())
  }, [])

  useEffect(() => {
    void (async () => {
      const [nextInfo, nextSettings] = await Promise.all([window.recorder.getInfo(), window.recorder.getSettings()])
      setLocale(nextInfo.locale)
      setInfo(nextInfo)
      setSettings(nextSettings)
      mixer.setDesktopEnabled(nextSettings.desktopEnabled)
      mixer.setMicEnabled(nextSettings.micEnabled)
      mixer.setDesktopVolume(nextSettings.desktopVolume)
      mixer.setMicVolume(nextSettings.micVolume)
      onSettingsRef.current(nextSettings)
      if (!nextInfo.usesSystemPicker) setSources(await window.recorder.listSources())
    })()
    return () => {
      stopPreview()
      void mixer.close()
    }
  }, [mixer, stopPreview])

  return { info, settings, sources, persist, refreshSources }
}
