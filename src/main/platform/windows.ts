import type { CapturePlatform, CaptureSelection, GrantedStreams } from './types'
import { findDesktopSource, listDesktopSources } from './sources'

// Untested on Windows. Uses the standard Electron capture and WASAPI loopback path.
export const createWindowsPlatform = (): CapturePlatform => {
  return {
    usesSystemPicker: false,
    desktopAudio: () => 'loopback',
    listSources: () => listDesktopSources(),
    grant: async (selection: CaptureSelection): Promise<GrantedStreams | null> => {
      if (!selection.sourceId) return null
      const source = await findDesktopSource(selection.sourceId)
      if (!source) return null
      return {
        video: source,
        audio: selection.desktopAudio ? 'loopback' : undefined
      }
    }
  }
}
