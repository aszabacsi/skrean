import { t } from '../../../shared/i18n'

export interface MixerLevels {
  desktop: number
  mic: number
}

interface SourceNodes {
  stream: MediaStream
  source: MediaStreamAudioSourceNode
  gain: GainNode
  analyser: AnalyserNode
}

export class AudioMixer {
  private context: AudioContext | null = null
  private destination: MediaStreamAudioDestinationNode | null = null
  private desktop: SourceNodes | null = null
  private mic: SourceNodes | null = null
  private desktopVolume = 1
  private micVolume = 1
  private desktopEnabled = true
  private micEnabled = true

  async ensure(): Promise<AudioContext> {
    if (!this.context || this.context.state === 'closed') {
      this.context = new AudioContext()
      this.destination = this.context.createMediaStreamDestination()
      this.desktop = null
      this.mic = null
    }
    if (this.context.state === 'suspended') await this.context.resume()
    return this.context
  }

  async setDesktopTrack(track: MediaStreamTrack | null): Promise<void> {
    await this.ensure()
    this.disconnect('desktop')
    if (!track) return
    this.desktop = this.attach(track)
    this.applyGains()
  }

  async setMicrophone(deviceId: string, echoCancellation: boolean): Promise<MediaStream> {
    await this.ensure()
    this.disconnect('mic')
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        deviceId: deviceId ? { exact: deviceId } : undefined,
        echoCancellation,
        noiseSuppression: echoCancellation,
        autoGainControl: false
      },
      video: false
    })
    const track = stream.getAudioTracks().at(0)
    if (!track) {
      stream.getTracks().forEach((item) => {
        item.stop()
      })
      throw new Error(t('microphoneNoAudio'))
    }
    this.mic = this.attach(track, stream)
    this.applyGains()
    return stream
  }

  stopMicrophone(): void {
    this.disconnect('mic')
  }

  setDesktopEnabled(enabled: boolean): void {
    this.desktopEnabled = enabled
    this.applyGains()
  }

  setMicEnabled(enabled: boolean): void {
    this.micEnabled = enabled
    this.applyGains()
  }

  setDesktopVolume(volume: number): void {
    this.desktopVolume = volume
    this.applyGains()
  }

  setMicVolume(volume: number): void {
    this.micVolume = volume
    this.applyGains()
  }

  mixedTrack(): MediaStreamTrack | null {
    if (!this.destination) return null
    if (!this.desktopEnabled && !this.micEnabled) return null
    if (!this.desktop && !this.mic) return null
    return this.destination.stream.getAudioTracks()[0] ?? null
  }

  levels(): MixerLevels {
    return {
      desktop: this.desktopEnabled ? readLevel(this.desktop?.analyser) : 0,
      mic: this.micEnabled ? readLevel(this.mic?.analyser) : 0
    }
  }

  micTrack(): MediaStreamTrack | null {
    return this.mic?.stream.getAudioTracks()[0] ?? null
  }

  async close(): Promise<void> {
    const context = this.context
    this.disconnect('desktop')
    this.disconnect('mic')
    this.context = null
    this.destination = null
    if (context && context.state !== 'closed') await context.close()
  }

  private attach(track: MediaStreamTrack, stream = new MediaStream([track])): SourceNodes {
    const context = this.context
    const destination = this.destination
    if (!context || !destination) throw new Error(t('audioMixerNotReady'))
    const source = context.createMediaStreamSource(new MediaStream([track]))
    const gain = context.createGain()
    const analyser = context.createAnalyser()
    analyser.fftSize = 1024
    source.connect(gain)
    gain.connect(analyser)
    gain.connect(destination)
    return { stream, source, gain, analyser }
  }

  private disconnect(which: 'desktop' | 'mic'): void {
    const current = which === 'desktop' ? this.desktop : this.mic
    if (!current) return
    current.source.disconnect()
    current.gain.disconnect()
    current.analyser.disconnect()
    if (which === 'mic') {
      current.stream.getTracks().forEach((track) => {
        track.stop()
      })
    }
    if (which === 'desktop') this.desktop = null
    else this.mic = null
  }

  private applyGains(): void {
    if (this.desktop) this.desktop.gain.gain.value = this.desktopEnabled ? this.desktopVolume : 0
    if (this.mic) this.mic.gain.gain.value = this.micEnabled ? this.micVolume : 0
  }
}

const readLevel = (analyser: AnalyserNode | undefined): number => {
  if (!analyser) return 0
  const data = new Float32Array(analyser.fftSize)
  analyser.getFloatTimeDomainData(data)
  let sum = 0
  for (const sample of data) sum += sample * sample
  return Math.min(1, Math.sqrt(sum / data.length) * 3)
}

export const listMicrophones = async (): Promise<MediaDeviceInfo[]> => {
  const devices = await navigator.mediaDevices.enumerateDevices()
  return devices.filter((device) => device.kind === 'audioinput')
}
