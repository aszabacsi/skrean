import { useEffect, useState } from 'react'
import { Button } from 'react-aria-components'
import { useTranslation } from 'react-i18next'
import type { RecentRecording } from '../../../shared/api'
import { classNames } from '../class-names'
import panelStyles from './panel.module.css'
import recentStyles from './recent-panel.module.css'

interface RecentPanelProps {
  outputDir: string
  savedPath: string | null
}

const formatModified = (modifiedAt: number, locale: string): string => {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(modifiedAt)
}

export const RecentPanel = ({ outputDir, savedPath }: RecentPanelProps) => {
  const { t, i18n } = useTranslation()
  const [videos, setVideos] = useState<RecentRecording[]>([])

  useEffect(() => {
    void window.recorder.listRecentRecordings().then(setVideos)
  }, [outputDir, savedPath])

  const latestPath = savedPath ?? videos.at(0)?.path ?? null

  return (
    <section className={panelStyles.section}>
      <h2>{t('recentVideos')}</h2>
      {videos.length === 0 ? (
        <p className={classNames(panelStyles.hint, panelStyles.footer)}>{t('noRecentVideos')}</p>
      ) : (
        <div className={panelStyles.group}>
          {videos.map((video) => {
            const latest = video.path === latestPath
            return (
              <Button
                key={video.path}
                className={classNames(panelStyles.row, recentStyles.video, latest && recentStyles.latest)}
                onPress={() => {
                  void window.recorder.openRecording(video.path)
                }}
              >
                {video.thumbnailDataUrl ? (
                  <img className={recentStyles.thumb} src={video.thumbnailDataUrl} alt="" />
                ) : (
                  <span className={recentStyles.thumb} />
                )}
                <span className={recentStyles.copy}>
                  <span className={recentStyles.name}>{video.name}</span>
                  <span className={recentStyles.meta}>{formatModified(video.modifiedAt, i18n.language)}</span>
                </span>
                {latest && <span className={recentStyles.badge}>{t('latestRecording')}</span>}
              </Button>
            )
          })}
        </div>
      )}
    </section>
  )
}
