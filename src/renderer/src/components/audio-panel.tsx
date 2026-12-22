import { SwitchButton, SwitchField } from 'react-aria-components'
import type { AppInfo, AppSettings } from '../../../shared/api'
import type { AudioMixer } from '../recorder/audio-mixer'
import { FieldSelect } from './field-select'
import { LevelMeter } from './level-meter'
import { VolumeSlider } from './volume-slider'

interface AudioPanelProps {
  settings: AppSettings
  info: AppInfo
  mixer: AudioMixer
  microphones: MediaDeviceInfo[]
  levels: { desktop: number; mic: number }
  recording: boolean
  persist: (patch: Partial<AppSettings>) => Promise<AppSettings>
}

export function AudioPanel(props: AudioPanelProps) {
  const { settings, info, mixer } = props
  const micOptions = [
    { id: 'default', label: 'System default' },
    ...props.microphones.map((device) => ({
      id: device.deviceId,
      label: device.label || 'Microphone'
    }))
  ]

  return (
    <section>
      <h2>Audio</h2>
      <SwitchField
        isSelected={settings.desktopEnabled}
        isDisabled={props.recording || info.desktopAudio !== 'loopback'}
        onChange={(desktopEnabled) => {
          mixer.setDesktopEnabled(desktopEnabled)
          void props.persist({ desktopEnabled })
        }}
      >
        <SwitchButton>
          <span className="indicator" />
          Desktop audio
        </SwitchButton>
      </SwitchField>
      {info.desktopAudio !== 'loopback' && (
        <p className="hint">Desktop audio needs a PulseAudio or PipeWire session.</p>
      )}
      <VolumeSlider
        label="Desktop volume"
        value={settings.desktopVolume}
        disabled={!settings.desktopEnabled}
        onChange={(desktopVolume) => {
          mixer.setDesktopVolume(desktopVolume)
          void props.persist({ desktopVolume })
        }}
      />
      <LevelMeter label="Desktop audio level" value={props.levels.desktop} />

      <SwitchField
        isSelected={settings.micEnabled}
        isDisabled={props.recording}
        onChange={(micEnabled) => {
          mixer.setMicEnabled(micEnabled)
          void props.persist({ micEnabled })
        }}
      >
        <SwitchButton>
          <span className="indicator" />
          Microphone
        </SwitchButton>
      </SwitchField>
      <FieldSelect
        label="Microphone"
        value={settings.micDeviceId || 'default'}
        disabled={!settings.micEnabled || props.recording}
        options={micOptions}
        onChange={(value) => {
          void props.persist({ micDeviceId: value === 'default' ? '' : value })
        }}
      />
      <VolumeSlider
        label="Microphone volume"
        value={settings.micVolume}
        disabled={!settings.micEnabled}
        onChange={(micVolume) => {
          mixer.setMicVolume(micVolume)
          void props.persist({ micVolume })
        }}
      />
      <LevelMeter label="Microphone level" value={props.levels.mic} />
      <SwitchField
        isSelected={settings.echoCancellation}
        isDisabled={props.recording}
        onChange={(echoCancellation) => {
          void props.persist({ echoCancellation })
        }}
      >
        <SwitchButton>
          <span className="indicator" />
          Echo cancellation
        </SwitchButton>
      </SwitchField>
      <p className="hint">
        Leave this off when you use headphones. Turn it on if the microphone can hear the speakers.
      </p>
    </section>
  )
}
