import { canEncodeAudio, canEncodeVideo } from 'mediabunny'
import { registerAacEncoder } from '@mediabunny/aac-encoder'
import { chooseProfile, type CodecCapabilities, type RecordingProfile } from '../../../shared/codecs'
import type { QualityPreset } from '../../../shared/api'

let registered = false

export const detectCapabilities = async (width: number, height: number, fps: number): Promise<CodecCapabilities> => {
  const [avc, vp9, opus, aacNative] = await Promise.all([
    canEncodeVideo('avc', { width, height, frameRate: fps }),
    canEncodeVideo('vp9', { width, height, frameRate: fps }),
    canEncodeAudio('opus'),
    canEncodeAudio('aac')
  ])

  if (!aacNative && !registered) {
    registerAacEncoder()
    registered = true
  }

  return {
    avc,
    vp9,
    opus,
    aac: aacNative || (await canEncodeAudio('aac'))
  }
}

export const selectProfile = async (
  preset: QualityPreset,
  width: number,
  height: number,
  fps: number
): Promise<RecordingProfile> => {
  return chooseProfile(await detectCapabilities(width, height, fps), preset, width, height, fps)
}
