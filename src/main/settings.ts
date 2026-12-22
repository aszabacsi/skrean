import { app } from 'electron'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import type { AppSettings } from '../shared/api'
import { sanitizeSettings } from '../shared/app-settings'

const defaults = (): AppSettings => ({
  outputDir: app.getPath('videos'),
  fps: 30,
  quality: 'high',
  videoBitrateMbps: 10,
  container: 'auto',
  videoCodec: 'auto',
  audioCodec: 'auto',
  audioBitrate: 160,
  resolution: 'native',
  keyFrameInterval: 2,
  hardwareAcceleration: 'no-preference',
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

const asRecord = (value: unknown): Record<string, unknown> | null => {
  if (!value || typeof value !== 'object') return null
  return value as Record<string, unknown>
}

export const readSettings = (): AppSettings => {
  const base = defaults()
  try {
    const parsed = asRecord(JSON.parse(readFileSync(settingsPath(), 'utf8')))
    if (!parsed) return base
    return sanitizeSettings(parsed, base)
  } catch {
    return base
  }
}

export const writeSettings = (patch: Partial<AppSettings>): AppSettings => {
  const next = sanitizeSettings({ ...readSettings(), ...patch }, defaults())
  mkdirSync(dirname(settingsPath()), { recursive: true })
  writeFileSync(settingsPath(), JSON.stringify(next, null, 2))
  return next
}
