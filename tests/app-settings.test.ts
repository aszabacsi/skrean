import { describe, expect, it } from 'vitest'
import type { AppSettings } from '../src/shared/api'
import { sanitizeSettings } from '../src/shared/app-settings'

const base: AppSettings = {
  outputDir: '/tmp',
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
}

describe('settings sanitizing', () => {
  it('keeps valid recording preferences', () => {
    const next = sanitizeSettings(
      { fps: 24, quality: 'custom', container: 'mkv', videoCodec: 'av1', audioBitrate: 192, resolution: '1080' },
      base
    )
    expect(next.fps).toBe(24)
    expect(next.quality).toBe('custom')
    expect(next.container).toBe('mkv')
    expect(next.videoCodec).toBe('av1')
    expect(next.audioBitrate).toBe(192)
    expect(next.resolution).toBe('1080')
  })

  it('falls back when stored values are invalid', () => {
    const next = sanitizeSettings({ fps: 12, container: 'avi', videoBitrateMbps: 200 }, base)
    expect(next.fps).toBe(30)
    expect(next.container).toBe('auto')
    expect(next.videoBitrateMbps).toBe(80)
  })
})
