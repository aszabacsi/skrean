import { useTranslation } from 'react-i18next'
import type { AppSettings } from '../../../shared/api'
import {
  parseAudioBitrateSetting,
  parseAudioCodecSetting,
  parseContainerSetting,
  parseEncoderSetting,
  parseKeyFrameSetting,
  parseVideoCodecSetting
} from '../session/quality'
import { FieldSelect } from './field-select'
import panelStyles from './panel.module.css'

interface FormatPanelProps {
  settings: AppSettings
  recording: boolean
  persist: (patch: Partial<AppSettings>) => Promise<AppSettings>
}

export const FormatPanel = (props: FormatPanelProps) => {
  const { t } = useTranslation()
  return (
    <section className={panelStyles.section}>
      <h2>{t('format')}</h2>
      <div className={panelStyles.group}>
        <FieldSelect
          label={t('container')}
          value={props.settings.container}
          disabled={props.recording}
          options={[
            { id: 'auto', label: t('auto') },
            { id: 'mp4', label: t('mp4') },
            { id: 'webm', label: t('webm') },
            { id: 'mkv', label: t('mkv') }
          ]}
          onChange={(value) => {
            void props.persist({ container: parseContainerSetting(value) })
          }}
        />
        <FieldSelect
          label={t('videoCodec')}
          value={props.settings.videoCodec}
          disabled={props.recording}
          options={[
            { id: 'auto', label: t('auto') },
            { id: 'avc', label: t('h264') },
            { id: 'hevc', label: t('h265') },
            { id: 'vp9', label: t('vp9') },
            { id: 'av1', label: t('av1') },
            { id: 'vp8', label: t('vp8') }
          ]}
          onChange={(value) => {
            void props.persist({ videoCodec: parseVideoCodecSetting(value) })
          }}
        />
        <FieldSelect
          label={t('audioCodec')}
          value={props.settings.audioCodec}
          disabled={props.recording}
          options={[
            { id: 'auto', label: t('auto') },
            { id: 'aac', label: t('aac') },
            { id: 'opus', label: t('opus') }
          ]}
          onChange={(value) => {
            void props.persist({ audioCodec: parseAudioCodecSetting(value) })
          }}
        />
        <FieldSelect
          label={t('audioBitrate')}
          value={String(props.settings.audioBitrate)}
          disabled={props.recording}
          options={[96, 128, 160, 192, 256].map((value) => ({
            id: String(value),
            label: t('audioBitrateValue', { value: String(value) })
          }))}
          onChange={(value) => {
            void props.persist({ audioBitrate: parseAudioBitrateSetting(value) })
          }}
        />
        <FieldSelect
          label={t('keyFrameInterval')}
          value={String(props.settings.keyFrameInterval)}
          disabled={props.recording}
          options={[
            { id: '1', label: t('keyFrame1') },
            { id: '2', label: t('keyFrame2') },
            { id: '5', label: t('keyFrame5') }
          ]}
          onChange={(value) => {
            void props.persist({ keyFrameInterval: parseKeyFrameSetting(value) })
          }}
        />
        <FieldSelect
          label={t('encoder')}
          value={props.settings.hardwareAcceleration}
          disabled={props.recording}
          options={[
            { id: 'no-preference', label: t('encoderAuto') },
            { id: 'prefer-hardware', label: t('encoderHardware') },
            { id: 'prefer-software', label: t('encoderSoftware') }
          ]}
          onChange={(value) => {
            void props.persist({ hardwareAcceleration: parseEncoderSetting(value) })
          }}
        />
      </div>
    </section>
  )
}
