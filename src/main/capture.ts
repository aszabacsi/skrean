import { session } from 'electron'
import type { CapturePlatform, CaptureSelection } from './platform/types'

let pending: CaptureSelection | null = null

export const prepareCapture = (selection: CaptureSelection): void => {
  pending = selection
}

const grantSelection = async (
  platform: CapturePlatform,
  callback: (streams: { video?: { id: string; name: string }; audio?: 'loopback' }) => void
): Promise<void> => {
  const selection = pending
  pending = null
  if (!selection) {
    callback({})
    return
  }

  try {
    const granted = await platform.grant(selection)
    if (!granted) {
      callback({})
      return
    }
    callback(granted)
  } catch {
    // The user cancelled the system picker, or the source disappeared.
    callback({})
  }
}

export const installCaptureHandler = (platform: CapturePlatform): void => {
  session.defaultSession.setPermissionRequestHandler((_contents, permission, callback) => {
    callback(permission === 'media' || permission === 'display-capture')
  })
  session.defaultSession.setPermissionCheckHandler((_contents, permission) => {
    return permission === 'media' || permission === 'display-capture'
  })

  session.defaultSession.setDisplayMediaRequestHandler((_request, callback) => {
    void grantSelection(platform, callback)
  })
}
