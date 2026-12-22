export type DesktopAudioMode = 'loopback' | 'unsupported'

export type SourceKind = 'screen' | 'window'

export interface CaptureSource {
  id: string
  name: string
  kind: SourceKind
  thumbnailDataUrl: string
}

export type QualityPreset = 'balanced' | 'high' | 'very-high' | 'custom'
export type FrameRate = 24 | 30 | 60
export type ContainerFormat = 'auto' | 'mp4' | 'webm' | 'mkv'
export type VideoCodecSetting = 'auto' | 'avc' | 'hevc' | 'vp9' | 'av1' | 'vp8'
export type AudioCodecSetting = 'auto' | 'aac' | 'opus'
export type ResolutionSetting = 'native' | '2160' | '1440' | '1080' | '720'
export type KeyFrameInterval = 1 | 2 | 5
export type EncoderPreference = 'no-preference' | 'prefer-hardware' | 'prefer-software'
export type AudioBitrate = 96 | 128 | 160 | 192 | 256

export interface AppSettings {
  outputDir: string
  fps: FrameRate
  quality: QualityPreset
  videoBitrateMbps: number
  container: ContainerFormat
  videoCodec: VideoCodecSetting
  audioCodec: AudioCodecSetting
  audioBitrate: AudioBitrate
  resolution: ResolutionSetting
  keyFrameInterval: KeyFrameInterval
  hardwareAcceleration: EncoderPreference
  micDeviceId: string
  desktopEnabled: boolean
  micEnabled: boolean
  desktopVolume: number
  micVolume: number
  echoCancellation: boolean
}

export interface AppInfo {
  platform: string
  locale: string
  usesSystemPicker: boolean
  desktopAudio: DesktopAudioMode
  videosPath: string
  verify: boolean
}

export interface RecordingHandle {
  id: string
  finalPath: string
}

export interface RecentRecording {
  path: string
  name: string
  modifiedAt: number
  size: number
  thumbnailDataUrl: string
}

export interface RecorderApi {
  getInfo: () => Promise<AppInfo>
  listSources: () => Promise<CaptureSource[]>
  prepareCapture: (selection: { sourceId: string | null; desktopAudio: boolean }) => Promise<void>
  beginRecording: (extension: string) => Promise<RecordingHandle>
  writeChunk: (id: string, position: number, data: Uint8Array) => Promise<void>
  finishRecording: (id: string) => Promise<string>
  cancelRecording: (id: string) => Promise<void>
  revealFile: (path: string) => Promise<void>
  openRecording: (path: string) => Promise<void>
  listRecentRecordings: () => Promise<RecentRecording[]>
  getSettings: () => Promise<AppSettings>
  updateSettings: (patch: Partial<AppSettings>) => Promise<AppSettings>
  chooseOutputDir: () => Promise<string | null>
  minimizeWindow: () => Promise<void>
  toggleMaximizeWindow: () => Promise<boolean>
  closeWindow: () => Promise<void>
  isWindowMaximized: () => Promise<boolean>
}
