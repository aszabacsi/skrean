import { Button } from 'react-aria-components'
import { useTranslation } from 'react-i18next'
import type { AppSettings } from '../../../shared/api'
import { classNames } from '../class-names'
import panelStyles from './panel.module.css'

interface OutputPanelProps {
  settings: AppSettings
  recording: boolean
  persist: (patch: Partial<AppSettings>) => Promise<AppSettings>
}

export const OutputPanel = (props: OutputPanelProps) => {
  const { t } = useTranslation()
  return (
    <section className={panelStyles.section}>
      <h2>{t('saveLocation')}</h2>
      <div className={panelStyles.group}>
        <p className={classNames(panelStyles.hint, panelStyles.savedPath)}>
          {t('savedTo', { path: props.settings.outputDir })}
        </p>
        <Button
          className={panelStyles.row}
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
