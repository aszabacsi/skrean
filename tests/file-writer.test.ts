import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { beginRecording, cancelRecording, finishRecording, writeChunk } from '../src/main/file-writer'

const dirs: string[] = []

afterEach(async () => {
  await Promise.all(dirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })))
})

describe('file writer', () => {
  it('writes chunks at the requested positions and renames on finish', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'screen-recorder-'))
    dirs.push(dir)
    const session = await beginRecording(dir, 'mp4')
    await writeChunk(session.id, 4, new Uint8Array([4, 5, 6]))
    await writeChunk(session.id, 0, new Uint8Array([0, 1, 2, 3]))
    const path = await finishRecording(session.id)
    expect(path.endsWith('.mp4')).toBe(true)
    expect(Array.from(await readFile(path))).toEqual([0, 1, 2, 3, 4, 5, 6])
  })

  it('removes the temporary file when a recording is cancelled', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'screen-recorder-'))
    dirs.push(dir)
    const session = await beginRecording(dir, 'webm')
    await writeChunk(session.id, 0, new Uint8Array([1, 2, 3]))
    await cancelRecording(session.id)
    await expect(readFile(session.finalPath)).rejects.toMatchObject({ code: 'ENOENT' })
  })
})
