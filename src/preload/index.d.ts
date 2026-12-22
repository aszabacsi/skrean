import type { RecorderApi } from '../shared/api'

declare global {
  interface Window {
    recorder: RecorderApi
  }
}

export {}
