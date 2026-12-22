export type RecorderState = 'idle' | 'recording' | 'paused' | 'stopping'

export type RecorderEvent = 'start' | 'pause' | 'resume' | 'stop' | 'stopped' | 'fail'

const transitions: Record<RecorderState, Partial<Record<RecorderEvent, RecorderState>>> = {
  idle: { start: 'recording' },
  recording: { pause: 'paused', stop: 'stopping', fail: 'stopping' },
  paused: { resume: 'recording', stop: 'stopping', fail: 'stopping' },
  stopping: { stopped: 'idle', fail: 'idle' }
}

export function transition(state: RecorderState, event: RecorderEvent): RecorderState {
  const next = transitions[state][event]
  if (!next) {
    throw new Error(`Cannot ${event} while ${state}`)
  }
  return next
}

export function canStart(state: RecorderState): boolean {
  return state === 'idle'
}
