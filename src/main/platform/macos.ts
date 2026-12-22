import type { CapturePlatform, CaptureSelection, GrantedStreams } from './types'
import { findDesktopSource, listDesktopSources } from './sources'

// Untested on macOS. System audio needs the Screen Recording permission, and on
// macOS 14.2+ the NSAudioCaptureUsageDescription key in a packaged app.
export const createMacPlatform = (): CapturePlatform => {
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
