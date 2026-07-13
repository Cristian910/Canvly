import { useMemo } from 'react'
import { motion, LayoutGroup } from 'framer-motion'
import { addDays } from '@/core/timeline/snap'
import type { ZoomLevel } from '@/types'

interface TimelineAxisProps {
  startDate: string
  zoom: ZoomLevel
  scrollOffsetDays: number
  pxPerDay: number
  containerWidth: number
}

interface AxisLabel {
  key: string
  date: string
  label: string
  sublabel?: string
  xPx: number
  isMonthBoundary: boolean
  isWeekBoundary: boolean
  isToday: boolean
  isWeekend: boolean
}

function generateLabels(
  startDate: string,
  zoom: ZoomLevel,
  scrollOffsetDays: number,
  pxPerDay: number,
  containerWidth: number
): AxisLabel[] {
  const locale = localStorage.getItem('canvly-locale') === 'en' ? 'en-US' : 'es-AR'
  const labels: AxisLabel[] = []
  const totalDaysVisible = Math.ceil(containerWidth / pxPerDay) + 4
  const today = new Date().toISOString().split('T')[0]
  const STEP: Record<ZoomLevel, number> = { day: 1, week: 1, month: 1 }
  const step = STEP[zoom]

  const startOffset = Math.floor(scrollOffsetDays)

  for (let d = -1; d <= totalDaysVisible + step; d += step) {
    const dayOffset = startOffset + d
    const date = addDays(startDate, dayOffset)
    const xPx = (dayOffset - scrollOffsetDays) * pxPerDay
    if (xPx > containerWidth + pxPerDay * 2) break

    const dateObj = new Date(date + 'T12:00:00')
    const dow = dateObj.getDay() // 0=Sun, 6=Sat
    const isWeekend = dow === 0 || dow === 6
    const isMonthBoundary = dateObj.getDate() === 1
    const isWeekBoundary = dow === 1 // Monday
    const isToday = date === today

    let label = ''
    let sublabel: string | undefined

    if (zoom === 'day') {
      // Show every day with day number
      label = String(dateObj.getDate())
      sublabel = isMonthBoundary
        ? dateObj.toLocaleDateString(locale, { month: 'short' })
        : dow === 1
        ? dateObj.toLocaleDateString(locale, { weekday: 'short' })
        : undefined
    } else if (zoom === 'week') {
      // Show only Mondays with week label + show 1st of month
      if (isWeekBoundary || isMonthBoundary || d === -1) {
        label = String(dateObj.getDate())
        sublabel = isMonthBoundary
          ? dateObj.toLocaleDateString(locale, { month: 'short', year: '2-digit' })
          : undefined
      }
    } else {
      // month zoom — show 1st of month
      if (isMonthBoundary || d === -1) {
        label = dateObj.toLocaleDateString(locale, { month: 'short' })
        sublabel = dateObj.toLocaleDateString(locale, { year: 'numeric' })
      }
    }

    if (!label && zoom !== 'day') continue

    labels.push({
      key: `${zoom}-${date}`,
      date,
      label,
      sublabel,
      xPx,
      isMonthBoundary,
      isWeekBoundary,
      isToday,
      isWeekend,
    })
  }

  return labels
}

export function TimelineAxis({
  startDate,
  zoom,
  scrollOffsetDays,
  pxPerDay,
  containerWidth,
}: TimelineAxisProps) {
  const labels = useMemo(
    () => generateLabels(startDate, zoom, scrollOffsetDays, pxPerDay, containerWidth),
    [startDate, zoom, scrollOffsetDays, pxPerDay, containerWidth]
  )

  const today = new Date().toISOString().split('T')[0]
  const todayOffset =
    (new Date(today + 'T12:00:00').getTime() - new Date(startDate + 'T12:00:00').getTime()) / 86_400_000
  const todayX = (todayOffset - scrollOffsetDays) * pxPerDay

  // Weekend shading for day/week zoom
  const weekendStripes = useMemo(() => {
    if (zoom === 'month') return []
    const stripes: { x: number; w: number; date: string }[] = []
    const total = Math.ceil(containerWidth / pxPerDay) + 4
    const startOffset = Math.floor(scrollOffsetDays)
    for (let d = -1; d <= total; d++) {
      const dayOffset = startOffset + d
      const date = addDays(startDate, dayOffset)
      const dateObj = new Date(date + 'T12:00:00')
      const dow = dateObj.getDay()
      if (dow === 0 || dow === 6) {
        const x = (dayOffset - scrollOffsetDays) * pxPerDay
        stripes.push({ x, w: pxPerDay, date })
      }
    }
    return stripes
  }, [startDate, zoom, scrollOffsetDays, pxPerDay, containerWidth])

  const AXIS_HEIGHT = 52

  return (
    <LayoutGroup>
      <div
        className="relative flex-shrink-0 border-b border-gray-200 bg-white overflow-hidden"
        style={{ height: AXIS_HEIGHT }}
        aria-hidden="true"
      >
        {/* Weekend stripes in axis */}
        {weekendStripes.map((s) => (
          <div
            key={s.date}
            className="absolute inset-y-0 bg-gray-50/80"
            style={{ left: s.x, width: s.w }}
          />
        ))}

        {/* Month separators */}
        {labels.filter((l) => l.isMonthBoundary).map((l) => (
          <div
            key={`sep-${l.key}`}
            className="absolute top-0 bottom-0 w-px bg-gray-300"
            style={{ left: l.xPx }}
          />
        ))}

        {/* Labels */}
        {labels.map((l) => (
          <motion.div
            key={l.key}
            layoutId={`axis-${l.key}`}
            style={{ position: 'absolute', left: l.xPx, top: 0, bottom: 0 }}
            layout
            transition={{ type: 'spring', stiffness: 250, damping: 28 }}
            className="flex flex-col items-start justify-center pl-1.5 select-none pointer-events-none"
          >
            <span
              className={`text-[11px] font-semibold leading-none ${
                l.isToday
                  ? 'text-indigo-600'
                  : l.isWeekend
                  ? 'text-gray-400'
                  : l.isMonthBoundary
                  ? 'text-gray-700'
                  : 'text-gray-500'
              }`}
            >
              {l.label}
            </span>
            {l.sublabel && (
              <span className="mt-0.5 text-[10px] text-gray-400 leading-none">{l.sublabel}</span>
            )}
          </motion.div>
        ))}

        {/* Today indicator line in axis */}
        {todayX >= 0 && todayX <= containerWidth && (
          <div
            className="absolute top-0 bottom-0 flex flex-col items-center"
            style={{ left: todayX - 1 }}
          >
            <div className="w-px flex-1 bg-indigo-500" />
          </div>
        )}
      </div>

      {/* Weekend stripes in content area — exported as a sibling via a portal-like div */}
      <div className="pointer-events-none absolute inset-x-0" style={{ top: AXIS_HEIGHT, bottom: 0, zIndex: 0 }}>
        {weekendStripes.map((s) => (
          <div
            key={s.date}
            className="absolute top-0 bottom-0 bg-gray-50/60"
            style={{ left: s.x, width: s.w }}
          />
        ))}
        {/* Today line in content */}
        {todayX >= 0 && todayX <= containerWidth && (
          <div
            className="absolute top-0 bottom-0 w-px bg-indigo-400/50"
            style={{ left: todayX - 1 }}
          />
        )}
      </div>
    </LayoutGroup>
  )
}
