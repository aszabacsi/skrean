import { describe, expect, it } from 'vitest'
import { canStart, transition } from '../src/shared/recorder-state'

describe('recorder state', () => {
  it('moves through a normal recording', () => {
    let state = transition('idle', 'start')
    expect(state).toBe('recording')
    state = transition(state, 'pause')
    expect(state).toBe('paused')
    state = transition(state, 'resume')
    expect(state).toBe('recording')
    state = transition(state, 'stop')
    expect(state).toBe('stopping')
    state = transition(state, 'stopped')
    expect(state).toBe('idle')
    expect(canStart(state)).toBe(true)
  })

  it('rejects invalid transitions', () => {
    expect(() => transition('idle', 'pause')).toThrow(/Cannot pause/)
    expect(() => transition('paused', 'start')).toThrow(/Cannot start/)
  })
})
