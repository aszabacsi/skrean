import { SwitchButton, SwitchField } from 'react-aria-components'
import { useTranslation } from 'react-i18next'
import type { AppSettings } from '../../../shared/api'
import type { AudioMixer } from '../recorder/audio-mixer'
import { classNames } from '../class-names'
import { FieldSelect } from './field-select'
import { LevelMeter } from './level-meter'
import { VolumeSlider } from './volume-slider'
import panelStyles from './panel.module.css'

interface MicrophonePanelProps {
  settings: AppSettings
  mixer: AudioMixer
  microphones: MediaDeviceInfo[]
  level: number
  recording: boolean
  persist: (patch: Partial<AppSettings>) => Promise<AppSettings>
}

export const MicrophonePanel = (props: MicrophonePanelProps) => {
  const { t } = useTranslation()
  const { settings, mixer } = props
  const micOptions = [
    { id: 'default', label: t('systemDefault') },
    ...props.microphones
      .filter((device) => device.deviceId && device.deviceId !== 'default')
      .map((device) => ({
        id: device.deviceId,
        label: device.label || t('microphone')
      }))
  ]

  return (
    <section className={panelStyles.section}>
      <h2>{t('microphone')}</h2>
      <div className={panelStyles.group}>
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
          label={t('inputDevice')}
          value={settings.micDeviceId || 'default'}
          disabled={!settings.micEnabled || props.recording}
          options={micOptions}
          onChange={(value) => {
            void props.persist({ micDeviceId: value === 'default' ? '' : value })
          }}
        />
        <div className={panelStyles.levelGroup}>
          <VolumeSlider
            label={t('microphoneVolume')}
            value={settings.micVolume}
            disabled={!settings.micEnabled}
            onChange={(micVolume) => {
              mixer.setMicVolume(micVolume)
              void props.persist({ micVolume })
            }}
          />
          <LevelMeter label={t('microphoneLevel')} value={props.level} />
        </div>
        <SwitchField
          isSelected={settings.echoCancellation}
          isDisabled={props.recording || !settings.micEnabled}
          onChange={(echoCancellation) => {
            void props.persist({ echoCancellation })
          }}
        >
          <SwitchButton>
            <span className="indicator" />
            {t('echoCancellation')}
          </SwitchButton>
        </SwitchField>
      </div>
      <p className={classNames(panelStyles.hint, panelStyles.footer)}>{t('echoCancellationHint')}</p>
    </section>
  )
}
