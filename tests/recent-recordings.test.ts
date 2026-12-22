import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { isInsideDirectory, listRecentRecordings } from '../src/main/recent-recordings'

const dirs: string[] = []

afterEach(async () => {
  await Promise.all(dirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })))
})

describe('recent recordings', () => {
  it('lists video files newest first and skips unfinished recordings', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'screen-recorder-recent-'))
    dirs.push(dir)
    await writeFile(join(dir, 'old.mp4'), 'old')
    await new Promise((resolve) => setTimeout(resolve, 20))
    await writeFile(join(dir, 'new.webm'), 'new')
    await writeFile(join(dir, 'skip.partial'), 'partial')
    await writeFile(join(dir, 'notes.txt'), 'notes')

    const recordings = await listRecentRecordings(dir)
    expect(recordings.map((recording) => recording.name)).toEqual(['new.webm', 'old.mp4'])
    expect(recordings.every((recording) => recording.thumbnailDataUrl === '')).toBe(true)
  })

  it('rejects paths outside the recordings folder', () => {
    expect(isInsideDirectory('/tmp/videos', '/tmp/videos/clip.mp4')).toBe(true)
    expect(isInsideDirectory('/tmp/videos', '/tmp/videos-other/clip.mp4')).toBe(false)
  })
})
