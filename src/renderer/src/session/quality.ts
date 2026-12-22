import type { AppSettings } from '../../../shared/api'

export function parseFps(value: string): AppSettings['fps'] {
  return value === '60' ? 60 : 30
}

export function parseQuality(value: string): AppSettings['quality'] {
  if (value === 'balanced' || value === 'very-high') return value
  return 'high'
}
