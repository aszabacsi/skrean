export type DesktopAudioMode = 'loopback' | 'unsupported'

export type SourceKind = 'screen' | 'window'

export interface CaptureSource {
  id: string
  name: string
  kind: SourceKind
  thumbnailDataUrl: string
}

export type QualityPreset = 'balanced' | 'high' | 'very-high'

export interface AppSettings {
  outputDir: string
  fps: 30 | 60
  quality: QualityPreset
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

export interface RecorderApi {
  getInfo: () => Promise<AppInfo>
  listSources: () => Promise<CaptureSource[]>
  prepareCapture: (selection: { sourceId: string | null; desktopAudio: boolean }) => Promise<void>
  beginRecording: (extension: string) => Promise<RecordingHandle>
  writeChunk: (id: string, position: number, data: Uint8Array) => Promise<void>
  finishRecording: (id: string) => Promise<string>
  cancelRecording: (id: string) => Promise<void>
  revealFile: (path: string) => Promise<void>
  getSettings: () => Promise<AppSettings>
  updateSettings: (patch: Partial<AppSettings>) => Promise<AppSettings>
  chooseOutputDir: () => Promise<string | null>
}
