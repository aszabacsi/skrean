import { Button } from 'react-aria-components'
import type { AppSettings } from '../../../shared/api'
import { parseFps, parseQuality } from '../session/quality'
import { FieldSelect } from './field-select'

interface QualityPanelProps {
  settings: AppSettings
  recording: boolean
  persist: (patch: Partial<AppSettings>) => Promise<AppSettings>
}

export function QualityPanel(props: QualityPanelProps) {
  return (
    <section>
      <h2>Quality</h2>
      <FieldSelect
        label="Frame rate"
        value={String(props.settings.fps)}
        disabled={props.recording}
        options={[
          { id: '30', label: '30 fps' },
          { id: '60', label: '60 fps' }
        ]}
        onChange={(value) => {
          void props.persist({ fps: parseFps(value) })
        }}
      />
      <FieldSelect
        label="Bitrate"
        value={props.settings.quality}
        disabled={props.recording}
        options={[
          { id: 'balanced', label: 'Balanced' },
          { id: 'high', label: 'High' },
          { id: 'very-high', label: 'Very high' }
        ]}
        onChange={(value) => {
          void props.persist({ quality: parseQuality(value) })
        }}
      />
      <p className="hint">Saved to {props.settings.outputDir}</p>
      <Button
        isDisabled={props.recording}
        onPress={() => {
          void window.recorder.chooseOutputDir().then((dir) => {
            if (dir) void props.persist({ outputDir: dir })
          })
        }}
      >
        Change folder
      </Button>
    </section>
  )
}
