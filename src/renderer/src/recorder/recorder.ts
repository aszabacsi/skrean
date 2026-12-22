import {
  MediaStreamAudioTrackSource,
  MediaStreamVideoTrackSource,
  MkvOutputFormat,
  Mp4OutputFormat,
  Output,
  Quality,
  StreamTarget,
  WebMOutputFormat,
  type StreamTargetChunk
} from 'mediabunny'
import { evenSize } from '../../../shared/codecs'
import { transition, type RecorderState } from '../../../shared/recorder-state'
import type { AppSettings } from '../../../shared/api'
import { t } from '../../../shared/i18n'
import { selectProfile } from './codecs'

export interface RecorderHooks {
  onWarning: (message: string) => void
  onStopped: (reason: string) => void
}

const asVideoTrack = (track: MediaStreamTrack): MediaStreamVideoTrack => {
  if (track.kind !== 'video') throw new Error(t('expectedVideoTrack'))
  return track as MediaStreamVideoTrack
}

const asAudioTrack = (track: MediaStreamTrack): MediaStreamAudioTrack => {
  if (track.kind !== 'audio') throw new Error(t('expectedAudioTrack'))
  return track as MediaStreamAudioTrack
}

export class ScreenRecorder {
  state: RecorderState = 'idle'
  private output: Output | null = null
  private videoSource: MediaStreamVideoTrackSource | null = null
  private audioSource: MediaStreamAudioTrackSource | null = null
  private sessionId: string | null = null
  private stopping: Promise<string | null> | null = null

  constructor(private readonly hooks: RecorderHooks) {}

  async start(options: {
    videoTrack: MediaStreamTrack
    audioTrack: MediaStreamTrack | null
    settings: AppSettings
  }): Promise<void> {
    this.state = transition(this.state, 'start')
    try {
      const trackSettings = options.videoTrack.getSettings()
      const width = evenSize(trackSettings.width ?? 1280)
      const height = evenSize(trackSettings.height ?? 720)
      const profile = await selectProfile(options.settings, width, height)
      const handle = await window.recorder.beginRecording(profile.extension)
      this.sessionId = handle.id

      const writable = new WritableStream<StreamTargetChunk>({
        write: (chunk) => window.recorder.writeChunk(handle.id, chunk.position, chunk.data)
      })

      const format =
        profile.container === 'mp4'
          ? new Mp4OutputFormat({ fastStart: false })
          : profile.container === 'mkv'
            ? new MkvOutputFormat()
            : new WebMOutputFormat()

      const output = new Output({
        format,
        target: new StreamTarget(writable, { chunked: true, chunkSize: 1024 * 1024 })
      })

      const videoSource = new MediaStreamVideoTrackSource(
        asVideoTrack(options.videoTrack),
        {
          codec: profile.videoCodec,
          quality: new Quality({ bitrate: profile.videoBitrate }),
          keyFrameInterval: profile.keyFrameInterval,
          latencyMode: 'realtime',
          hardwareAcceleration: profile.hardwareAcceleration,
          sizeChangeBehavior: 'contain',
          transform: { width: profile.width, height: profile.height }
        },
        { frameRate: options.settings.fps }
      )

      output.addVideoTrack(videoSource, { frameRate: options.settings.fps })
      this.videoSource = videoSource

      if (options.audioTrack) {
        const audioSource = new MediaStreamAudioTrackSource(asAudioTrack(options.audioTrack), {
          codec: profile.audioCodec,
          quality: new Quality({ bitrate: profile.audioBitrate })
        })
        output.addAudioTrack(audioSource)
        this.audioSource = audioSource
        void audioSource.errorPromise.catch((error: unknown) => {
          this.hooks.onWarning(error instanceof Error ? error.message : t('audioEncodingFailed'))
          void this.stop(t('audioEncodingFailed'))
        })
      }

      void videoSource.errorPromise.catch((error: unknown) => {
        this.hooks.onWarning(error instanceof Error ? error.message : t('videoEncodingFailed'))
        void this.stop(t('videoEncodingFailed'))
      })

      await output.start()
      this.output = output
    } catch (error) {
      this.state = 'idle'
      if (this.sessionId) {
        await window.recorder.cancelRecording(this.sessionId).catch(() => undefined)
        this.sessionId = null
      }
      throw error
    }
  }

  pause(): void {
    this.state = transition(this.state, 'pause')
    this.videoSource?.pause()
    this.audioSource?.pause()
  }

  resume(): void {
    this.state = transition(this.state, 'resume')
    this.videoSource?.resume()
    this.audioSource?.resume()
  }

  async stop(reason = t('recordingSaved')): Promise<string | null> {
    if (this.stopping) return this.stopping
    if (this.state === 'idle') return null
    if (this.state !== 'stopping') this.state = transition(this.state, 'stop')

    this.stopping = this.finish(reason)
    return this.stopping
  }

  private async finish(reason: string): Promise<string | null> {
    const output = this.output
    const sessionId = this.sessionId
    this.output = null
    this.sessionId = null
    this.videoSource = null
    this.audioSource = null

    try {
      if (output?.state === 'started') await output.finalize()
      const path = sessionId ? await window.recorder.finishRecording(sessionId) : null
      this.state = transition(this.state, 'stopped')
      this.stopping = null
      this.hooks.onStopped(reason)
      return path
    } catch (error) {
      if (sessionId) await window.recorder.cancelRecording(sessionId).catch(() => undefined)
      this.state = 'idle'
      this.stopping = null
      const message = error instanceof Error ? error.message : t('couldNotFinishRecording')
      this.hooks.onWarning(message)
      this.hooks.onStopped(message)
      return null
    }
  }
}
