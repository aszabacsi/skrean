import { readdir, stat } from 'node:fs/promises'
import { extname, join, resolve, sep } from 'node:path'
import type { RecentRecording } from '../shared/api'
import { t } from '../shared/i18n'
import { thumbnailFor } from './video-thumbnail'

const videoExtensions = new Set(['.mp4', '.webm', '.mkv'])

export const isInsideDirectory = (directory: string, target: string): boolean => {
  const root = resolve(directory)
  const path = resolve(target)
  return path === root || path.startsWith(root.endsWith(sep) ? root : `${root}${sep}`)
}

export const assertInsideDirectory = (directory: string, target: string): void => {
  if (!isInsideDirectory(directory, target)) {
    throw new Error(t('revealOutsideFolder'))
  }
}

export const listRecentRecordings = async (directory: string, limit = 8): Promise<RecentRecording[]> => {
  let names: string[]
  try {
    names = await readdir(directory)
  } catch {
    return []
  }

  const recordings = await Promise.all(
    names
      .filter((name) => videoExtensions.has(extname(name).toLowerCase()) && !name.endsWith('.partial'))
      .map(async (name) => {
        const path = join(directory, name)
        const info = await stat(path)
        if (!info.isFile()) return null
        return {
          path,
          name,
          modifiedAt: info.mtimeMs,
          size: info.size,
          thumbnailDataUrl: ''
        }
      })
  )

  const recent = recordings
    .filter((recording): recording is RecentRecording => recording !== null)
    .sort((left, right) => right.modifiedAt - left.modifiedAt)
    .slice(0, limit)

  return Promise.all(
    recent.map(async (recording) => ({
      ...recording,
      thumbnailDataUrl: await thumbnailFor(recording.path, recording.modifiedAt)
    }))
  )
}
