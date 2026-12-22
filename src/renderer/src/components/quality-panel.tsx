import { useTranslation } from 'react-i18next'
import type { AppSettings } from '../../../shared/api'
import { parseFps, parseQuality } from '../session/quality'
import { FieldSelect } from './field-select'

interface QualityPanelProps {
  settings: AppSettings
  recording: boolean
  persist: (patch: Partial<AppSettings>) => Promise<AppSettings>
}

export const QualityPanel = (props: QualityPanelProps) => {
  const { t } = useTranslation()
  return (
    <section className="panel-section">
      <h2>{t('video')}</h2>
      <div className="panel-group">
        <FieldSelect
          label={t('frameRate')}
          value={String(props.settings.fps)}
          disabled={props.recording}
          options={[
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
            { id: 'very-high', label: t('veryHigh') }
          ]}
          onChange={(value) => {
            void props.persist({ quality: parseQuality(value) })
          }}
        />
      </div>
    </section>
  )
}
