import { useTranslation } from 'react-i18next'
import type { AppSettings } from '../../../shared/api'
import { parseFps, parseQuality } from '../session/quality'
import { FieldSelect } from './field-select'
import panelStyles from './panel.module.css'

interface QualityPanelProps {
  settings: AppSettings
  recording: boolean
  persist: (patch: Partial<AppSettings>) => Promise<AppSettings>
}

const bitrateOptions = [4, 6, 8, 10, 12, 16, 20, 24, 32, 40, 50, 80]

export const QualityPanel = (props: QualityPanelProps) => {
  const { t } = useTranslation()
  const bitrateChoices = bitrateOptions.includes(props.settings.videoBitrateMbps)
    ? bitrateOptions
    : [...bitrateOptions, props.settings.videoBitrateMbps].sort((left, right) => left - right)

  return (
    <section className={panelStyles.section}>
      <h2>{t('video')}</h2>
      <div className={panelStyles.group}>
        <FieldSelect
          label={t('frameRate')}
          value={String(props.settings.fps)}
          disabled={props.recording}
          options={[
            { id: '24', label: t('fps24') },
            { id: '30', label: t('fps30') },
            { id: '60', label: t('fps60') }
          ]}
          onChange={(value) => {
            void props.persist({ fps: parseFps(value) })
          }}
        />
        <FieldSelect
          label={t('bitrate')}
          value={props.settings.quality}
          disabled={props.recording}
          options={[
            { id: 'balanced', label: t('balanced') },
            { id: 'high', label: t('high') },
            { id: 'very-high', label: t('veryHigh') },
            { id: 'custom', label: t('custom') }
          ]}
          onChange={(value) => {
            void props.persist({ quality: parseQuality(value) })
          }}
        />
        {props.settings.quality === 'custom' && (
          <FieldSelect
            label={t('videoBitrate')}
            value={String(props.settings.videoBitrateMbps)}
            disabled={props.recording}
            options={bitrateChoices.map((value) => ({
              id: String(value),
              label: t('videoBitrateValue', { value: String(value) })
            }))}
            onChange={(value) => {
              void props.persist({ videoBitrateMbps: Number(value) })
            }}
          />
        )}
      </div>
    </section>
  )
}
