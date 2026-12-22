import { useCallback, useEffect, useState } from 'react'
import { sameMicrophones } from '../../../shared/microphone-devices'
import { listMicrophones } from '../recorder/microphone-devices'

const refreshMs = 2000

export const useMicrophones = () => {
  const [microphones, setMicrophones] = useState<MediaDeviceInfo[]>([])

  const refreshMicrophones = useCallback(async () => {
    const next = await listMicrophones()
    setMicrophones((current) => (sameMicrophones(current, next) ? current : next))
  }, [])

  useEffect(() => {
    const refresh = () => {
      void refreshMicrophones()
    }
    refresh()
    navigator.mediaDevices.addEventListener('devicechange', refresh)
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    const timer = window.setInterval(refresh, refreshMs)
    return () => {
      navigator.mediaDevices.removeEventListener('devicechange', refresh)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
      window.clearInterval(timer)
    }
  }, [refreshMicrophones])

  return { microphones, refreshMicrophones }
}
