import { desktopCapturer } from 'electron'
import type { CaptureSource } from '../../shared/api'

export const listDesktopSources = async (): Promise<CaptureSource[]> => {
  const sources = await desktopCapturer.getSources({
    types: ['screen', 'window'],
    thumbnailSize: { width: 320, height: 180 },
    fetchWindowIcons: false
  })

  return sources.map((source) => ({
    id: source.id,
    name: source.name,
    kind: source.id.startsWith('screen:') ? 'screen' : 'window',
    thumbnailDataUrl: source.thumbnail.toDataURL()
  }))
}

export const findDesktopSource = async (sourceId: string): Promise<{ id: string; name: string } | null> => {
  const sources = await desktopCapturer.getSources({
    types: ['screen', 'window'],
    thumbnailSize: { width: 0, height: 0 }
  })
  const match = sources.find((source) => source.id === sourceId)
  return match ? { id: match.id, name: match.name } : null
}
