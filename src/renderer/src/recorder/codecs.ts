import { canEncodeAudio, canEncodeVideo } from 'mediabunny'
import { registerAacEncoder } from '@mediabunny/aac-encoder'
import { chooseProfile, type CodecCapabilities, type RecordingProfile } from '../../../shared/codecs'
import type { AppSettings } from '../../../shared/api'

let registered = false

export const detectCapabilities = async (width: number, height: number, fps: number): Promise<CodecCapabilities> => {
  const [avc, hevc, vp9, av1, vp8, opus, aacNative] = await Promise.all([
    canEncodeVideo('avc', { width, height, frameRate: fps }),
    canEncodeVideo('hevc', { width, height, frameRate: fps }),
    canEncodeVideo('vp9', { width, height, frameRate: fps }),
    canEncodeVideo('av1', { width, height, frameRate: fps }),
    canEncodeVideo('vp8', { width, height, frameRate: fps }),
    canEncodeAudio('opus'),
    canEncodeAudio('aac')
  ])

  if (!aacNative && !registered) {
    registerAacEncoder()
    registered = true
  }

  return {
    avc,
    hevc,
    vp9,
    av1,
    vp8,
    opus,
    aac: aacNative || (await canEncodeAudio('aac'))
  }
}

export const selectProfile = async (
  settings: AppSettings,
  width: number,
  height: number
): Promise<RecordingProfile> => {
  return chooseProfile(await detectCapabilities(width, height, settings.fps), settings, width, height)
}
