import { app } from 'electron'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import type { AppSettings } from '../shared/api'

const defaults = (): AppSettings => ({
  outputDir: app.getPath('videos'),
  fps: 30,
  quality: 'high',
  micDeviceId: '',
  desktopEnabled: true,
  micEnabled: true,
  desktopVolume: 1,
  micVolume: 1,
  echoCancellation: false
})

const settingsPath = (): string => {
  return join(app.getPath('userData'), 'settings.json')
}

const clampVolume = (value: number): number => {
  if (!Number.isFinite(value)) return 1
  return Math.min(2, Math.max(0, value))
}

const asRecord = (value: unknown): Record<string, unknown> | null => {
  if (!value || typeof value !== 'object') return null
  return value as Record<string, unknown>
}

export const readSettings = (): AppSettings => {
  const base = defaults()
  try {
    const parsed = asRecord(JSON.parse(readFileSync(settingsPath(), 'utf8')))
    if (!parsed) return base
    return {
      ...base,
      fps: parsed.fps === 60 ? 60 : 30,
      quality: parsed.quality === 'balanced' || parsed.quality === 'very-high' ? parsed.quality : 'high',
      micDeviceId: typeof parsed.micDeviceId === 'string' ? parsed.micDeviceId : base.micDeviceId,
      desktopEnabled: typeof parsed.desktopEnabled === 'boolean' ? parsed.desktopEnabled : base.desktopEnabled,
      micEnabled: typeof parsed.micEnabled === 'boolean' ? parsed.micEnabled : base.micEnabled,
      desktopVolume: clampVolume(typeof parsed.desktopVolume === 'number' ? parsed.desktopVolume : base.desktopVolume),
      micVolume: clampVolume(typeof parsed.micVolume === 'number' ? parsed.micVolume : base.micVolume),
      echoCancellation: typeof parsed.echoCancellation === 'boolean' ? parsed.echoCancellation : base.echoCancellation,
      outputDir: typeof parsed.outputDir === 'string' && parsed.outputDir ? parsed.outputDir : base.outputDir
    }
  } catch {
    return base
  }
}

export const writeSettings = (patch: Partial<AppSettings>): AppSettings => {
  const next = { ...readSettings(), ...patch }
  next.desktopVolume = clampVolume(next.desktopVolume)
  next.micVolume = clampVolume(next.micVolume)
  next.fps = next.fps === 60 ? 60 : 30
  mkdirSync(dirname(settingsPath()), { recursive: true })
  writeFileSync(settingsPath(), JSON.stringify(next, null, 2))
  return next
}
