import { existsSync } from 'node:fs'
import { join } from 'node:path'
import type { CapturePlatform, CaptureSelection, GrantedStreams } from './types'
import { findDesktopSource, listDesktopSources } from './sources'

const isWayland = (): boolean => {
  return process.env.XDG_SESSION_TYPE === 'wayland' || Boolean(process.env.WAYLAND_DISPLAY)
}

const pulseAvailable = (): boolean => {
  if (process.env.PULSE_SERVER) return true
  const runtime = process.env.XDG_RUNTIME_DIR
  return Boolean(runtime && existsSync(join(runtime, 'pulse', 'native')))
}

export const createLinuxPlatform = (): CapturePlatform => {
  const wayland = isWayland()

  return {
    usesSystemPicker: wayland,
    desktopAudio: () => (pulseAvailable() ? 'loopback' : 'unsupported'),
    listSources: async () => (wayland ? [] : listDesktopSources()),
    grant: async (selection: CaptureSelection): Promise<GrantedStreams | null> => {
      const audio = selection.desktopAudio && pulseAvailable() ? 'loopback' : undefined
      if (wayland) {
        // Wayland source ids from one PipeWire session cannot be reused. A placeholder
        // lets Chromium open the system picker once, when capture actually starts.
        return { video: { id: 'screen:0:0', name: 'Screen' }, audio }
      }
      if (!selection.sourceId) return null
      const source = await findDesktopSource(selection.sourceId)
      if (!source) return null
      return { video: source, audio }
    }
  }
}
