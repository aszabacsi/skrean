import { Button, Disclosure, DisclosurePanel, Heading } from 'react-aria-components'
import { useTranslation } from 'react-i18next'
import type { AppSettings } from '../../../shared/api'
import { parseResolutionSetting } from '../session/quality'
import { FieldSelect } from './field-select'
import { FormatPanel } from './format-panel'

interface AdvancedPanelProps {
  settings: AppSettings
  recording: boolean
  persist: (patch: Partial<AppSettings>) => Promise<AppSettings>
}

export const AdvancedPanel = (props: AdvancedPanelProps) => {
  const { t } = useTranslation()
  return (
    <section className="panel-section">
      <h2>{t('advanced')}</h2>
      <Disclosure className="react-aria-Disclosure advanced-disclosure">
        <Heading className="advanced-heading">
          <div className="panel-group">
            <Button slot="trigger" className="react-aria-Button disclosure-trigger">
              {t('advancedSettings')}
            </Button>
          </div>
        </Heading>
        <DisclosurePanel className="react-aria-DisclosurePanel advanced-panel">
          <div className="panel-group">
            <FieldSelect
              label={t('resolution')}
              value={props.settings.resolution}
              disabled={props.recording}
              options={[
                { id: 'native', label: t('nativeResolution') },
                { id: '2160', label: t('resolution2160') },
                { id: '1440', label: t('resolution1440') },
                { id: '1080', label: t('resolution1080') },
                { id: '720', label: t('resolution720') }
              ]}
              onChange={(value) => {
                void props.persist({ resolution: parseResolutionSetting(value) })
              }}
            />
          </div>
          <FormatPanel settings={props.settings} recording={props.recording} persist={props.persist} />
        </DisclosurePanel>
      </Disclosure>
    </section>
  )
}
