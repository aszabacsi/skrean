import { useEffect, useState } from 'react'
import { Button } from 'react-aria-components'
import { useTranslation } from 'react-i18next'
import type { RecentRecording } from '../../../shared/api'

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
    <section className="panel-section">
      <h2>{t('recentVideos')}</h2>
      {videos.length === 0 ? (
        <p className="hint panel-footer">{t('noRecentVideos')}</p>
      ) : (
        <div className="panel-group">
          {videos.map((video) => {
            const latest = video.path === latestPath
            return (
              <Button
                key={video.path}
                className={latest ? 'react-aria-Button recent-video latest' : 'react-aria-Button recent-video'}
                onPress={() => {
                  void window.recorder.openRecording(video.path)
                }}
              >
                {video.thumbnailDataUrl ? (
                  <img className="recent-video-thumb" src={video.thumbnailDataUrl} alt="" />
                ) : (
                  <span className="recent-video-thumb placeholder" />
                )}
                <span className="recent-video-copy">
                  <span className="recent-video-name">{video.name}</span>
                  <span className="recent-video-meta">{formatModified(video.modifiedAt, i18n.language)}</span>
                </span>
                {latest && <span className="recent-video-badge">{t('latestRecording')}</span>}
              </Button>
            )
          })}
        </div>
      )}
    </section>
  )
}
