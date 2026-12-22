import type { AppSettings } from '../../../shared/api'

export const parseFps = (value: string): AppSettings['fps'] => {
  return value === '60' ? 60 : 30
}

export const parseQuality = (value: string): AppSettings['quality'] => {
  if (value === 'balanced' || value === 'very-high') return value
  return 'high'
}
