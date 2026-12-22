import type {
  AppSettings,
  AudioCodecSetting,
  ContainerFormat,
  QualityPreset,
  ResolutionSetting,
  VideoCodecSetting
} from './api'
import { t } from './i18n'

export interface CodecCapabilities {
  avc: boolean
  hevc: boolean
  vp9: boolean
  av1: boolean
  vp8: boolean
  aac: boolean
  opus: boolean
}

export interface RecordingProfile {
  container: 'mp4' | 'webm' | 'mkv'
  extension: 'mp4' | 'webm' | 'mkv'
  videoCodec: 'avc' | 'hevc' | 'vp9' | 'av1' | 'vp8'
  audioCodec: 'aac' | 'opus'
  videoBitrate: number
  audioBitrate: number
  width: number
  height: number
  keyFrameInterval: number
  hardwareAcceleration: AppSettings['hardwareAcceleration']
}

const mp4Video = ['avc', 'hevc', 'vp9', 'av1', 'vp8'] as const
const webmVideo = ['vp9', 'av1', 'vp8'] as const
const mkvVideo = ['avc', 'hevc', 'vp9', 'av1', 'vp8'] as const
const mp4Audio = ['aac', 'opus'] as const
const webmAudio = ['opus'] as const
const mkvAudio = ['aac', 'opus'] as const

export const videoBitrate = (preset: QualityPreset, width: number, height: number, fps: number): number => {
  const pixels = Math.max(1, width * height)
  const reference = 1920 * 1080
  const scale = Math.max(0.5, pixels / reference)
  const fpsScale = fps >= 60 ? 1.5 : fps <= 24 ? 0.85 : 1
  const base = preset === 'very-high' ? 16_000_000 : preset === 'high' ? 10_000_000 : 6_000_000
  return Math.round(base * scale * fpsScale)
}

export const evenSize = (value: number): number => {
  const rounded = Math.max(2, Math.floor(value))
  return rounded % 2 === 0 ? rounded : rounded - 1
}

export const fitResolution = (
  width: number,
  height: number,
  resolution: ResolutionSetting
): { width: number; height: number } => {
  if (resolution === 'native') return { width: evenSize(width), height: evenSize(height) }
  const target = Number(resolution)
  if (height <= target) return { width: evenSize(width), height: evenSize(height) }
  const scale = target / height
  return { width: evenSize(width * scale), height: evenSize(target) }
}

const capableVideo = (capabilities: CodecCapabilities, codec: RecordingProfile['videoCodec']): boolean => {
  return capabilities[codec]
}

const capableAudio = (capabilities: CodecCapabilities, codec: RecordingProfile['audioCodec']): boolean => {
  return capabilities[codec]
}

const videoChoices = (container: RecordingProfile['container']): readonly RecordingProfile['videoCodec'][] => {
  if (container === 'webm') return webmVideo
  if (container === 'mkv') return mkvVideo
  return mp4Video
}

const audioChoices = (container: RecordingProfile['container']): readonly RecordingProfile['audioCodec'][] => {
  if (container === 'webm') return webmAudio
  if (container === 'mkv') return mkvAudio
  return mp4Audio
}

const pickVideo = (
  container: RecordingProfile['container'],
  requested: VideoCodecSetting,
  capabilities: CodecCapabilities
): RecordingProfile['videoCodec'] => {
  const allowed = videoChoices(container)
  if (requested !== 'auto') {
    if (!allowed.includes(requested)) throw new Error(t('incompatibleFormat'))
    if (!capableVideo(capabilities, requested)) throw new Error(t('codecUnavailable', { codec: requested }))
    return requested
  }
  const fallback = allowed.find((codec) => capableVideo(capabilities, codec))
  if (!fallback) throw new Error(t('noSupportedFormat'))
  return fallback
}

const pickAudio = (
  container: RecordingProfile['container'],
  requested: AudioCodecSetting,
  capabilities: CodecCapabilities
): RecordingProfile['audioCodec'] => {
  const allowed = audioChoices(container)
  if (requested !== 'auto') {
    if (!allowed.includes(requested)) throw new Error(t('incompatibleFormat'))
    if (!capableAudio(capabilities, requested)) throw new Error(t('codecUnavailable', { codec: requested }))
    return requested
  }
  const fallback = allowed.find((codec) => capableAudio(capabilities, codec))
  if (!fallback) throw new Error(t('noSupportedFormat'))
  return fallback
}

const resolveContainer = (
  requested: ContainerFormat,
  videoCodec: VideoCodecSetting,
  audioCodec: AudioCodecSetting,
  capabilities: CodecCapabilities
): RecordingProfile['container'] => {
  if (requested !== 'auto') return requested
  const candidates: RecordingProfile['container'][] = ['mp4', 'webm', 'mkv']
  for (const container of candidates) {
    try {
      pickVideo(container, videoCodec, capabilities)
      pickAudio(container, audioCodec, capabilities)
      return container
    } catch {
      continue
    }
  }
  throw new Error(t('noSupportedFormat'))
}

export const chooseProfile = (
  capabilities: CodecCapabilities,
  settings: Pick<
    AppSettings,
    | 'quality'
    | 'videoBitrateMbps'
    | 'container'
    | 'videoCodec'
    | 'audioCodec'
    | 'audioBitrate'
    | 'resolution'
    | 'keyFrameInterval'
    | 'hardwareAcceleration'
    | 'fps'
  >,
  width: number,
  height: number
): RecordingProfile => {
  const size = fitResolution(width, height, settings.resolution)
  const container = resolveContainer(settings.container, settings.videoCodec, settings.audioCodec, capabilities)
  const videoCodec = pickVideo(container, settings.videoCodec, capabilities)
  const audioCodec = pickAudio(container, settings.audioCodec, capabilities)
  const bitrate =
    settings.quality === 'custom'
      ? settings.videoBitrateMbps * 1_000_000
      : videoBitrate(settings.quality, size.width, size.height, settings.fps)
  return {
    container,
    extension: container,
    videoCodec,
    audioCodec,
    videoBitrate: bitrate,
    audioBitrate: settings.audioBitrate * 1000,
    width: size.width,
    height: size.height,
    keyFrameInterval: settings.keyFrameInterval,
    hardwareAcceleration: settings.hardwareAcceleration
  }
}
