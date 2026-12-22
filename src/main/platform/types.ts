import type { CaptureSource, DesktopAudioMode } from '../../shared/api'

export interface CaptureSelection {
  sourceId: string | null
  desktopAudio: boolean
}

export interface GrantedStreams {
  video: { id: string; name: string }
  audio?: 'loopback'
}

export interface CapturePlatform {
  usesSystemPicker: boolean
  listSources: () => Promise<CaptureSource[]>
  desktopAudio: () => DesktopAudioMode
  grant: (selection: CaptureSelection) => Promise<GrantedStreams | null>
}
