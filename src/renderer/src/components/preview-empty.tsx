import { Button } from 'react-aria-components'
import { useTranslation } from 'react-i18next'
import type { CaptureSource } from '../../../shared/api'
import { classNames } from '../class-names'
import emptyStyles from './preview-empty.module.css'
import sourceStyles from './source.module.css'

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
    <div className={emptyStyles.empty}>
      <p className={emptyStyles.title}>{t('chooseWhatToRecord')}</p>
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
        <div className={emptyStyles.sources}>
          {props.sources.map((source) => (
            <Button
              key={source.id}
              className={classNames(
                'react-aria-Button',
                sourceStyles.source,
                source.id === props.selectedId && sourceStyles.selected
              )}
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
