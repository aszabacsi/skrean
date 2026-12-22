import { Button } from 'react-aria-components'
import { useTranslation } from 'react-i18next'
import type { AppSettings } from '../../../shared/api'

interface OutputPanelProps {
  settings: AppSettings
  recording: boolean
  persist: (patch: Partial<AppSettings>) => Promise<AppSettings>
}

export const OutputPanel = (props: OutputPanelProps) => {
  const { t } = useTranslation()
  return (
    <section className="panel-section">
      <h2>{t('saveLocation')}</h2>
      <div className="panel-group">
        <p className="hint saved-path">{t('savedTo', { path: props.settings.outputDir })}</p>
        <Button
          isDisabled={props.recording}
          onPress={() => {
            void window.recorder.chooseOutputDir().then((dir) => {
              if (dir) void props.persist({ outputDir: dir })
            })
          }}
        >
          {t('changeFolder')}
        </Button>
      </div>
    </section>
  )
}
