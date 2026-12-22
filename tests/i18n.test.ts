import { describe, expect, it } from 'vitest'
import { initI18n, setLocale, t } from '../src/shared/i18n'

initI18n()

describe('i18n', () => {
  it('returns English copy and interpolates values', () => {
    setLocale('en-US')
    expect(t('startRecording')).toBe('Start recording')
    expect(t('savedPath', { path: '/tmp/clip.mp4' })).toBe('Saved /tmp/clip.mp4')
  })

  it('falls back to English for an unsupported locale', () => {
    setLocale('hu-HU')
    expect(t('appName')).toBe('Screen Recorder')
  })
})
