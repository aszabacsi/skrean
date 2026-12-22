import { Button } from 'react-aria-components'
import { useTranslation } from 'react-i18next'
import type { CaptureSource } from '../../../shared/api'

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
    <section className="panel-section">
      <h2>{t('source')}</h2>
      {props.usesSystemPicker ? (
        <>
          <div className="panel-group">
            <Button
              isDisabled={locked}
              onPress={() => {
                props.onChoose(null)
              }}
            >
              {t('chooseScreenOrWindow')}
            </Button>
          </div>
          <p className="hint panel-footer">{t('waylandHint')}</p>
        </>
      ) : (
        <div className="panel-group">
          <div className="sources">
            {props.sources.map((source) => (
              <Button
                key={source.id}
                className={
                  source.id === props.selectedId ? 'react-aria-Button source selected' : 'react-aria-Button source'
                }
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
