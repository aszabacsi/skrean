import { Button } from 'react-aria-components'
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

export function SourcePanel(props: SourcePanelProps) {
  const locked = props.busy || props.recording
  return (
    <section>
      <h2>Source</h2>
      {props.usesSystemPicker ? (
        <>
          <p className="hint">Wayland lets the system dialog choose a display or an application window.</p>
          <Button
            isDisabled={locked}
            onPress={() => {
              props.onChoose(null)
            }}
          >
            Choose screen or window
          </Button>
        </>
      ) : (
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
            Refresh sources
          </Button>
        </div>
      )}
    </section>
  )
}
