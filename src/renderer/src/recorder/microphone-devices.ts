import { uniqueMicrophones } from '../../../shared/microphone-devices'

export const listMicrophones = async (): Promise<MediaDeviceInfo[]> => {
  return uniqueMicrophones(await navigator.mediaDevices.enumerateDevices())
}
