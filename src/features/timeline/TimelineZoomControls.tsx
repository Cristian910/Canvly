import { useTranslation } from 'react-i18next'
import { useTimelineStore } from '@/store/timeline.store'
import type { ZoomLevel } from '@/types'

const ZOOM_LEVELS: ZoomLevel[] = ['day', 'week', 'month']

export function TimelineZoomControls() {
  const { t } = useTranslation('timeline')
  const { zoomLevel, setZoom } = useTimelineStore()

  return (
    <div className="flex items-center gap-1 p-2" role="group" aria-label={t('zoom.label')}>
      {ZOOM_LEVELS.map((level) => (
        <button
          key={level}
          onClick={() => setZoom(level)}
          aria-pressed={zoomLevel === level}
          className={`
            rounded-md px-3 py-1.5 text-xs font-medium transition-colors
            focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500
            ${
              zoomLevel === level
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }
          `}
        >
          {t(`zoom.${level}`)}
        </button>
      ))}
    </div>
  )
}
