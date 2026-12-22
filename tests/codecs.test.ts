import { describe, expect, it } from 'vitest'
import type { AppSettings } from '../src/shared/api'
import { chooseProfile, evenSize, fitResolution, videoBitrate } from '../src/shared/codecs'

const caps = {
  avc: true,
  hevc: true,
  vp9: true,
  av1: true,
  vp8: true,
  aac: true,
  opus: true
}

const settings = (patch: Partial<AppSettings> = {}): AppSettings => ({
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
  echoCancellation: false,
  ...patch
})

describe('codec selection', () => {
  it('prefers MP4 when H.264 and AAC are available', () => {
    const profile = chooseProfile(caps, settings(), 1920, 1080)
    expect(profile.container).toBe('mp4')
    expect(profile.videoCodec).toBe('avc')
    expect(profile.audioCodec).toBe('aac')
  })

  it('keeps MP4 and switches to Opus when AAC is missing', () => {
    const profile = chooseProfile({ ...caps, aac: false }, settings({ quality: 'balanced' }), 1280, 720)
    expect(profile.extension).toBe('mp4')
    expect(profile.audioCodec).toBe('opus')
  })

  it('honors an explicit WebM VP9 profile', () => {
    const profile = chooseProfile(
      caps,
      settings({ container: 'webm', videoCodec: 'vp9', audioCodec: 'opus' }),
      1920,
      1080
    )
    expect(profile.container).toBe('webm')
    expect(profile.audioCodec).toBe('opus')
    expect(profile.audioBitrate).toBe(160_000)
  })

  it('uses a custom video bitrate without scaling', () => {
    const profile = chooseProfile(caps, settings({ quality: 'custom', videoBitrateMbps: 18 }), 3840, 2160)
    expect(profile.videoBitrate).toBe(18_000_000)
  })

  it('scales bitrate with resolution and frame rate', () => {
    const hd = videoBitrate('high', 1920, 1080, 30)
    const uhd = videoBitrate('high', 3840, 2160, 30)
    const fast = videoBitrate('high', 1920, 1080, 60)
    expect(uhd).toBeGreaterThan(hd)
    expect(fast).toBeGreaterThan(hd)
  })

  it('downscales to the chosen resolution and keeps even sizes', () => {
    expect(fitResolution(1920, 1080, '720')).toEqual({ width: 1280, height: 720 })
    expect(evenSize(1921)).toBe(1920)
    expect(evenSize(1080)).toBe(1080)
  })
})
