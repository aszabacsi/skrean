import type { CapturePlatform } from './types'
import { createLinuxPlatform } from './linux'
import { createMacPlatform } from './macos'
import { createWindowsPlatform } from './windows'

export const createPlatform = (): CapturePlatform => {
  if (process.platform === 'win32') return createWindowsPlatform()
  if (process.platform === 'darwin') return createMacPlatform()
  return createLinuxPlatform()
}
