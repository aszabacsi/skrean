import type {
  AppSettings,
  AudioBitrate,
  AudioCodecSetting,
  ContainerFormat,
  EncoderPreference,
  FrameRate,
  KeyFrameInterval,
  QualityPreset,
  ResolutionSetting,
  VideoCodecSetting
} from './api'

const oneOf = <T extends string | number>(value: unknown, allowed: readonly T[], fallback: T): T => {
  return allowed.includes(value as T) ? (value as T) : fallback
}

export const clampVolume = (value: number): number => {
  if (!Number.isFinite(value)) return 1
  return Math.min(2, Math.max(0, value))
}

export const clampVideoBitrateMbps = (value: number): number => {
  if (!Number.isFinite(value)) return 10
  return Math.min(80, Math.max(2, Math.round(value)))
}

export const parseFrameRate = (value: unknown): FrameRate => {
  return oneOf(value, [24, 30, 60], 30)
}

export const parseQuality = (value: unknown): QualityPreset => {
  return oneOf(value, ['balanced', 'high', 'very-high', 'custom'], 'high')
}

export const parseContainer = (value: unknown): ContainerFormat => {
  return oneOf(value, ['auto', 'mp4', 'webm', 'mkv'], 'auto')
}

export const parseVideoCodec = (value: unknown): VideoCodecSetting => {
  return oneOf(value, ['auto', 'avc', 'hevc', 'vp9', 'av1', 'vp8'], 'auto')
}

export const parseAudioCodec = (value: unknown): AudioCodecSetting => {
  return oneOf(value, ['auto', 'aac', 'opus'], 'auto')
}

export const parseAudioBitrate = (value: unknown): AudioBitrate => {
  return oneOf(value, [96, 128, 160, 192, 256], 160)
}

export const parseResolution = (value: unknown): ResolutionSetting => {
  return oneOf(value, ['native', '2160', '1440', '1080', '720'], 'native')
}

export const parseKeyFrameInterval = (value: unknown): KeyFrameInterval => {
  return oneOf(value, [1, 2, 5], 2)
}

export const parseEncoderPreference = (value: unknown): EncoderPreference => {
  return oneOf(value, ['no-preference', 'prefer-hardware', 'prefer-software'], 'no-preference')
}

export const sanitizeSettings = (parsed: Record<string, unknown>, base: AppSettings): AppSettings => {
  return {
    ...base,
    fps: parseFrameRate(parsed.fps),
    quality: parseQuality(parsed.quality),
    videoBitrateMbps: clampVideoBitrateMbps(
      typeof parsed.videoBitrateMbps === 'number' ? parsed.videoBitrateMbps : base.videoBitrateMbps
    ),
    container: parseContainer(parsed.container),
    videoCodec: parseVideoCodec(parsed.videoCodec),
    audioCodec: parseAudioCodec(parsed.audioCodec),
    audioBitrate: parseAudioBitrate(parsed.audioBitrate),
    resolution: parseResolution(parsed.resolution),
    keyFrameInterval: parseKeyFrameInterval(parsed.keyFrameInterval),
    hardwareAcceleration: parseEncoderPreference(parsed.hardwareAcceleration),
    micDeviceId: typeof parsed.micDeviceId === 'string' ? parsed.micDeviceId : base.micDeviceId,
    desktopEnabled: typeof parsed.desktopEnabled === 'boolean' ? parsed.desktopEnabled : base.desktopEnabled,
    micEnabled: typeof parsed.micEnabled === 'boolean' ? parsed.micEnabled : base.micEnabled,
    desktopVolume: clampVolume(typeof parsed.desktopVolume === 'number' ? parsed.desktopVolume : base.desktopVolume),
    micVolume: clampVolume(typeof parsed.micVolume === 'number' ? parsed.micVolume : base.micVolume),
    echoCancellation: typeof parsed.echoCancellation === 'boolean' ? parsed.echoCancellation : base.echoCancellation,
    outputDir: typeof parsed.outputDir === 'string' && parsed.outputDir ? parsed.outputDir : base.outputDir
  }
}
