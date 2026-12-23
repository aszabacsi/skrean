import { Button } from 'react-aria-components'
import { useTranslation } from 'react-i18next'
import type { CaptureSource } from '../../../shared/api'
import { classNames } from '../class-names'
import panelStyles from './panel.module.css'
import sourceStyles from './source.module.css'

interface SourcePanelProps {
  usesSystemPicker: boolean
  previewReady: boolean
  sources: CaptureSource[]
  selectedId: string | null
  busy: boolean
  recording: boolean
  onChoose: (sourceId: string | null) => void
  onRefresh: () => void
}

export const SourcePanel = (props: SourcePanelProps) => {
  const { t } = useTranslation()
  const locked = props.busy || props.recording
  return (
    <section className={panelStyles.section}>
      <h2>{t('source')}</h2>
      {props.usesSystemPicker ? (
        <>
          <div className={panelStyles.group}>
            <Button
              className={panelStyles.row}
              isDisabled={locked}
              onPress={() => {
                props.onChoose(null)
              }}
            >
              {t('chooseScreenOrWindow')}
            </Button>
          </div>
          <p className={classNames(panelStyles.hint, panelStyles.footer)}>{t('waylandHint')}</p>
        </>
      ) : (
        <div className={panelStyles.group}>
          <div className={sourceStyles.sources}>
            {props.sources.map((source) => (
              <Button
                key={source.id}
                className={classNames(
                  'react-aria-Button',
                  sourceStyles.source,
                  source.id === props.selectedId && sourceStyles.selected
                )}
                isDisabled={locked}
                onPress={() => {
                  props.onChoose(source.id)
                }}
              >
                <img src={source.thumbnailDataUrl} alt="" />
                <span>{source.name}</span>
              </Button>
            ))}
            <Button isDisabled={locked} onPress={props.onRefresh}>
              {t('refreshSources')}
            </Button>
          </div>
        </div>
      )}
    </section>
  )
}
