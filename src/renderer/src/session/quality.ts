import {
  parseAudioBitrate,
  parseAudioCodec,
  parseContainer,
  parseEncoderPreference,
  parseFrameRate,
  parseKeyFrameInterval,
  parseQuality as parseQualitySetting,
  parseResolution,
  parseVideoCodec
} from '../../../shared/app-settings'
import type { AppSettings } from '../../../shared/api'

export const parseFps = (value: string): AppSettings['fps'] => {
  return parseFrameRate(Number(value))
}

export const parseQuality = (value: string): AppSettings['quality'] => {
  return parseQualitySetting(value)
}

export const parseContainerSetting = (value: string): AppSettings['container'] => {
  return parseContainer(value)
}

export const parseVideoCodecSetting = (value: string): AppSettings['videoCodec'] => {
  return parseVideoCodec(value)
}

export const parseAudioCodecSetting = (value: string): AppSettings['audioCodec'] => {
  return parseAudioCodec(value)
}

export const parseAudioBitrateSetting = (value: string): AppSettings['audioBitrate'] => {
  return parseAudioBitrate(Number(value))
}

export const parseResolutionSetting = (value: string): AppSettings['resolution'] => {
  return parseResolution(value)
}

export const parseKeyFrameSetting = (value: string): AppSettings['keyFrameInterval'] => {
  return parseKeyFrameInterval(Number(value))
}

export const parseEncoderSetting = (value: string): AppSettings['hardwareAcceleration'] => {
  return parseEncoderPreference(value)
}
