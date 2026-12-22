import { randomUUID } from 'node:crypto'
import { mkdir, open, rename, unlink, type FileHandle } from 'node:fs/promises'
import { join } from 'node:path'
import { t } from '../shared/i18n'

interface Session {
  handle: FileHandle
  tempPath: string
  finalPath: string
}

const sessions = new Map<string, Session>()

const isExistError = (error: unknown): boolean => {
  return error instanceof Error && 'code' in error && error.code === 'EEXIST'
}

const stamp = (date = new Date()): string => {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${String(date.getFullYear())}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}-${pad(date.getMinutes())}-${pad(date.getSeconds())}`
}

const uniquePath = async (dir: string, extension: string): Promise<string> => {
  const base = `${t('recordingFilePrefix')} ${stamp()}`
  for (let index = 0; index < 100; index++) {
    const name = index === 0 ? `${base}.${extension}` : `${base} ${String(index)}.${extension}`
    const candidate = join(dir, name)
    try {
      const handle = await open(candidate, 'wx')
      await handle.close()
      await unlink(candidate)
      return candidate
    } catch (error) {
      if (!isExistError(error)) throw error
    }
  }
  throw new Error(t('uniqueRecordingNameFailed'))
}

export const beginRecording = async (
  outputDir: string,
  extension: string
): Promise<{ id: string; finalPath: string }> => {
  if (extension !== 'mp4' && extension !== 'webm' && extension !== 'mkv') {
    throw new Error(t('unsupportedRecordingFormat'))
  }
  await mkdir(outputDir, { recursive: true })
  const finalPath = await uniquePath(outputDir, extension)
  const tempPath = `${finalPath}.partial`
  const handle = await open(tempPath, 'w')
  const id = randomUUID()
  sessions.set(id, { handle, tempPath, finalPath })
  return { id, finalPath }
}

export const writeChunk = async (id: string, position: number, data: Uint8Array): Promise<void> => {
  const session = sessions.get(id)
  if (!session) throw new Error(t('recordingSessionClosed'))
  if (!Number.isInteger(position) || position < 0) throw new Error(t('invalidWritePosition'))
  await session.handle.write(data, 0, data.byteLength, position)
}

export const finishRecording = async (id: string): Promise<string> => {
  const session = sessions.get(id)
  if (!session) throw new Error(t('recordingSessionClosed'))
  sessions.delete(id)
  await session.handle.close()
  await rename(session.tempPath, session.finalPath)
  return session.finalPath
}

export const cancelRecording = async (id: string): Promise<void> => {
  const session = sessions.get(id)
  if (!session) return
  sessions.delete(id)
  await session.handle.close().catch(() => undefined)
  await unlink(session.tempPath).catch(() => undefined)
}

export const cancelAllRecordings = async (): Promise<void> => {
  await Promise.all([...sessions.keys()].map((id) => cancelRecording(id)))
}
