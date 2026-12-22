import { describe, expect, it } from 'vitest'
import { chooseProfile, evenSize, videoBitrate } from '../src/shared/codecs'

describe('codec selection', () => {
  it('prefers MP4 when H.264 and AAC are available', () => {
    const profile = chooseProfile({ avc: true, vp9: true, aac: true, opus: true }, 'high', 1920, 1080, 30)
    expect(profile.container).toBe('mp4')
    expect(profile.videoCodec).toBe('avc')
    expect(profile.audioCodec).toBe('aac')
  })

  it('falls back to WebM when MP4 codecs are missing', () => {
    const profile = chooseProfile({ avc: false, vp9: true, aac: false, opus: true }, 'balanced', 1280, 720, 30)
    expect(profile.extension).toBe('webm')
    expect(profile.videoCodec).toBe('vp9')
  })

  it('scales bitrate with resolution and frame rate', () => {
    const hd = videoBitrate('high', 1920, 1080, 30)
    const uhd = videoBitrate('high', 3840, 2160, 30)
    const fast = videoBitrate('high', 1920, 1080, 60)
    expect(uhd).toBeGreaterThan(hd)
    expect(fast).toBeGreaterThan(hd)
  })

  it('rounds frame sizes down to even numbers', () => {
    expect(evenSize(1921)).toBe(1920)
    expect(evenSize(1080)).toBe(1080)
  })
})
