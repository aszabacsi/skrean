import { randomUUID } from 'node:crypto'
import { mkdir, open, rename, unlink, type FileHandle } from 'node:fs/promises'
import { join } from 'node:path'

interface Session {
  handle: FileHandle
  tempPath: string
  finalPath: string
}

const sessions = new Map<string, Session>()

function isExistError(error: unknown): boolean {
  return error instanceof Error && 'code' in error && error.code === 'EEXIST'
}

function stamp(date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${String(date.getFullYear())}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}-${pad(date.getMinutes())}-${pad(date.getSeconds())}`
}

async function uniquePath(dir: string, extension: string): Promise<string> {
  const base = `Screen recording ${stamp()}`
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
  throw new Error('Could not create a unique recording name')
}

export async function beginRecording(outputDir: string, extension: string): Promise<{ id: string; finalPath: string }> {
  if (extension !== 'mp4' && extension !== 'webm') {
    throw new Error('Unsupported recording format')
  }
  await mkdir(outputDir, { recursive: true })
  const finalPath = await uniquePath(outputDir, extension)
  const tempPath = `${finalPath}.partial`
  const handle = await open(tempPath, 'w')
  const id = randomUUID()
  sessions.set(id, { handle, tempPath, finalPath })
  return { id, finalPath }
}

export async function writeChunk(id: string, position: number, data: Uint8Array): Promise<void> {
  const session = sessions.get(id)
  if (!session) throw new Error('Recording session is not open')
  if (!Number.isInteger(position) || position < 0) throw new Error('Invalid write position')
  await session.handle.write(data, 0, data.byteLength, position)
}

export async function finishRecording(id: string): Promise<string> {
  const session = sessions.get(id)
  if (!session) throw new Error('Recording session is not open')
  sessions.delete(id)
  await session.handle.close()
  await rename(session.tempPath, session.finalPath)
  return session.finalPath
}

export async function cancelRecording(id: string): Promise<void> {
  const session = sessions.get(id)
  if (!session) return
  sessions.delete(id)
  await session.handle.close().catch(() => undefined)
  await unlink(session.tempPath).catch(() => undefined)
}

export async function cancelAllRecordings(): Promise<void> {
  await Promise.all([...sessions.keys()].map((id) => cancelRecording(id)))
}
