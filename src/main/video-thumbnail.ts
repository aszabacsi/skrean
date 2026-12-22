import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)
const cache = new Map<string, string>()

const toDataUrl = (image: Buffer, mime: 'image/jpeg' | 'image/png'): string => {
  return `data:${mime};base64,${image.toString('base64')}`
}

const nativeThumbnail = async (path: string): Promise<string> => {
  if (process.platform !== 'darwin' && process.platform !== 'win32') return ''
  try {
    const { nativeImage } = await import('electron')
    const image = await nativeImage.createThumbnailFromPath(path, { width: 192, height: 108 })
    if (image.isEmpty()) return ''
    return image.toDataURL()
  } catch {
    return ''
  }
}

const ffmpegThumbnail = async (path: string): Promise<string> => {
  try {
    const { stdout } = await execFileAsync(
      'ffmpeg',
      [
        '-hide_banner',
        '-loglevel',
        'error',
        '-ss',
        '0.4',
        '-i',
        path,
        '-frames:v',
        '1',
        '-vf',
        'scale=192:-2',
        '-f',
        'image2pipe',
        '-vcodec',
        'mjpeg',
        'pipe:1'
      ],
      { encoding: 'buffer', timeout: 8000, maxBuffer: 2_000_000 }
    )
    if (!stdout.length) return ''
    return toDataUrl(stdout, 'image/jpeg')
  } catch {
    return ''
  }
}

export const thumbnailFor = async (path: string, modifiedAt: number): Promise<string> => {
  const key = `${path}:${String(modifiedAt)}`
  const cached = cache.get(key)
  if (cached !== undefined) return cached
  const thumbnail = (await nativeThumbnail(path)) || (await ffmpegThumbnail(path))
  cache.set(key, thumbnail)
  return thumbnail
}
