import { describe, expect, it } from 'vitest'
import { sameMicrophones, uniqueMicrophones } from '../src/shared/microphone-devices'

describe('microphone device listing', () => {
  it('keeps unique audio inputs and drops empty ids', () => {
    expect(
      uniqueMicrophones([
        { kind: 'audioinput', deviceId: 'default', label: 'Default' },
        { kind: 'audiooutput', deviceId: 'speaker', label: 'Speaker' },
        { kind: 'audioinput', deviceId: '', label: 'Hidden' },
        { kind: 'audioinput', deviceId: 'fifine', label: 'FIFINE Microphone Mono' },
        { kind: 'audioinput', deviceId: 'fifine', label: 'FIFINE Microphone Mono' }
      ])
    ).toEqual([
      { kind: 'audioinput', deviceId: 'default', label: 'Default' },
      { kind: 'audioinput', deviceId: 'fifine', label: 'FIFINE Microphone Mono' }
    ])
  })

  it('detects a newly listed microphone', () => {
    const current = [{ kind: 'audioinput', deviceId: 'webcam', label: 'Full HD webcam Mono' }]
    const next = [
      { kind: 'audioinput', deviceId: 'webcam', label: 'Full HD webcam Mono' },
      { kind: 'audioinput', deviceId: 'fifine', label: 'FIFINE Microphone Mono' }
    ]
    expect(sameMicrophones(current, current)).toBe(true)
    expect(sameMicrophones(current, next)).toBe(false)
  })
})
