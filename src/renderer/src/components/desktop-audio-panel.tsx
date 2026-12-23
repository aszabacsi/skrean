import { SwitchButton, SwitchField } from 'react-aria-components'
import { useTranslation } from 'react-i18next'
import type { AppInfo, AppSettings } from '../../../shared/api'
import type { AudioMixer } from '../recorder/audio-mixer'
import { classNames } from '../class-names'
import { LevelMeter } from './level-meter'
import { VolumeSlider } from './volume-slider'
import panelStyles from './panel.module.css'

interface DesktopAudioPanelProps {
  settings: AppSettings
  info: AppInfo
  mixer: AudioMixer
  level: number
  recording: boolean
  persist: (patch: Partial<AppSettings>) => Promise<AppSettings>
}

export const DesktopAudioPanel = (props: DesktopAudioPanelProps) => {
  const { t } = useTranslation()
  const { settings, info, mixer } = props

  return (
    <section className={panelStyles.section}>
      <h2>{t('desktopAudio')}</h2>
      <div className={panelStyles.group}>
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
        <div className={panelStyles.levelGroup}>
          <VolumeSlider
            label={t('desktopVolume')}
            value={settings.desktopVolume}
            disabled={!settings.desktopEnabled}
            onChange={(desktopVolume) => {
              mixer.setDesktopVolume(desktopVolume)
              void props.persist({ desktopVolume })
            }}
          />
          <LevelMeter label={t('desktopAudioLevel')} value={props.level} />
        </div>
      </div>
      {info.desktopAudio !== 'loopback' && (
        <p className={classNames(panelStyles.hint, panelStyles.footer)}>{t('desktopAudioUnsupported')}</p>
      )}
    </section>
  )
}
