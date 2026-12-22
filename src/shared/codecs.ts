import type { QualityPreset } from './api'

export interface CodecCapabilities {
  avc: boolean
  vp9: boolean
  aac: boolean
  opus: boolean
}

export interface RecordingProfile {
  container: 'mp4' | 'webm'
  extension: 'mp4' | 'webm'
  videoCodec: 'avc' | 'vp9'
  audioCodec: 'aac' | 'opus'
  videoBitrate: number
  audioBitrate: number
}

export function videoBitrate(preset: QualityPreset, width: number, height: number, fps: number): number {
  const pixels = Math.max(1, width * height)
  const reference = 1920 * 1080
  const scale = Math.max(0.5, pixels / reference)
  const fpsScale = fps >= 60 ? 1.5 : 1
  const base = preset === 'very-high' ? 16_000_000 : preset === 'high' ? 10_000_000 : 6_000_000
  return Math.round(base * scale * fpsScale)
}

export function chooseProfile(
  capabilities: CodecCapabilities,
  preset: QualityPreset,
  width: number,
  height: number,
  fps: number
): RecordingProfile {
  const bitrate = videoBitrate(preset, width, height, fps)
  if (capabilities.avc && capabilities.aac) {
    return {
      container: 'mp4',
      extension: 'mp4',
      videoCodec: 'avc',
      audioCodec: 'aac',
      videoBitrate: bitrate,
      audioBitrate: 160_000
    }
  }
  if (capabilities.vp9 && capabilities.opus) {
    return {
      container: 'webm',
      extension: 'webm',
      videoCodec: 'vp9',
      audioCodec: 'opus',
      videoBitrate: bitrate,
      audioBitrate: 128_000
    }
  }
  throw new Error('No supported recording format is available on this system')
}

export function evenSize(value: number): number {
  const rounded = Math.max(2, Math.floor(value))
  return rounded % 2 === 0 ? rounded : rounded - 1
}
