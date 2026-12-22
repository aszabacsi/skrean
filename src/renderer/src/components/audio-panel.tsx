import { SwitchButton, SwitchField } from 'react-aria-components'
import { useTranslation } from 'react-i18next'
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

export const AudioPanel = (props: AudioPanelProps) => {
  const { t } = useTranslation()
  const { settings, info, mixer } = props
  const micOptions = [
    { id: 'default', label: t('systemDefault') },
    ...props.microphones.map((device) => ({
      id: device.deviceId,
      label: device.label || t('microphone')
    }))
  ]

  return (
    <section>
      <h2>{t('audio')}</h2>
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
          {t('desktopAudio')}
        </SwitchButton>
      </SwitchField>
      {info.desktopAudio !== 'loopback' && <p className="hint">{t('desktopAudioUnsupported')}</p>}
      <VolumeSlider
        label={t('desktopVolume')}
        value={settings.desktopVolume}
        disabled={!settings.desktopEnabled}
        onChange={(desktopVolume) => {
          mixer.setDesktopVolume(desktopVolume)
          void props.persist({ desktopVolume })
        }}
      />
      <LevelMeter label={t('desktopAudioLevel')} value={props.levels.desktop} />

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
          {t('microphone')}
        </SwitchButton>
      </SwitchField>
      <FieldSelect
        label={t('microphone')}
        value={settings.micDeviceId || 'default'}
        disabled={!settings.micEnabled || props.recording}
        options={micOptions}
        onChange={(value) => {
          void props.persist({ micDeviceId: value === 'default' ? '' : value })
        }}
      />
      <VolumeSlider
        label={t('microphoneVolume')}
        value={settings.micVolume}
        disabled={!settings.micEnabled}
        onChange={(micVolume) => {
          mixer.setMicVolume(micVolume)
          void props.persist({ micVolume })
        }}
      />
      <LevelMeter label={t('microphoneLevel')} value={props.levels.mic} />
      <SwitchField
        isSelected={settings.echoCancellation}
        isDisabled={props.recording}
        onChange={(echoCancellation) => {
          void props.persist({ echoCancellation })
        }}
      >
        <SwitchButton>
          <span className="indicator" />
          {t('echoCancellation')}
        </SwitchButton>
      </SwitchField>
      <p className="hint">{t('echoCancellationHint')}</p>
    </section>
  )
}
