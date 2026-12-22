import { Button } from 'react-aria-components'
import { useTranslation } from 'react-i18next'
import type { CaptureSource } from '../../../shared/api'

interface PreviewEmptyProps {
  usesSystemPicker: boolean
  sources: CaptureSource[]
  selectedId: string | null
  busy: boolean
  onChoose: (sourceId: string | null) => void
  onRefresh: () => void
}

export const PreviewEmpty = (props: PreviewEmptyProps) => {
  const { t } = useTranslation()
  return (
    <div className="preview-empty">
      <p className="preview-empty-title">{t('chooseWhatToRecord')}</p>
      <p>{t('previewHint')}</p>
      {props.usesSystemPicker ? (
        <Button
          className="react-aria-Button"
          isDisabled={props.busy}
          onPress={() => {
            props.onChoose(null)
          }}
        >
          {t('chooseScreenOrWindow')}
        </Button>
      ) : (
        <div className="preview-empty-sources">
          {props.sources.map((source) => (
            <Button
              key={source.id}
              className={
                source.id === props.selectedId ? 'react-aria-Button source selected' : 'react-aria-Button source'
              }
              isDisabled={props.busy}
              onPress={() => {
                props.onChoose(source.id)
              }}
            >
              <img src={source.thumbnailDataUrl} alt="" />
              <span>{source.name}</span>
            </Button>
          ))}
          <Button className="react-aria-Button" isDisabled={props.busy} onPress={props.onRefresh}>
            {t('refreshSources')}
          </Button>
        </div>
      )}
    </div>
  )
}
