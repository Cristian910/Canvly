import { useRef, useCallback, useMemo, useState, useEffect } from 'react'
import { useTimelineStore } from '@/store/timeline.store'
import { resolveConflicts } from '@/core/timeline/collision'
import { computeNewStartDate, diffDays, addDays, PX_PER_DAY } from '@/core/timeline/snap'
import { TimelineAxis } from './TimelineAxis'
import { TimelinePhaseBlock } from './TimelinePhaseBlock'
import { TimelineZoomControls } from './TimelineZoomControls'
import type { Phase, Project } from '@/types'

interface InteractiveTimelineProps {
  project: Project
  onPhaseMoved: (phaseId: string, newStart: string, newEnd: string) => void
  onPhaseEdit: (phaseId: string) => void
  onPhaseDelete: (phaseId: string) => void
  onPhaseDuplicate: (phaseId: string) => void
  canEdit: boolean
}

export function InteractiveTimeline({
  project,
  onPhaseMoved,
  onPhaseEdit,
  onPhaseDelete,
  onPhaseDuplicate,
  canEdit,
}: InteractiveTimelineProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [containerWidth, setContainerWidth] = useState(800)
  const isEn = localStorage.getItem('canvly-locale') === 'en'

  const {
    zoomLevel,
    scrollOffsetDays,
    drag,
    conflicts,
    beginDrag,
    updateDrag,
    commitDrag,
    cancelDrag,
    setConflicts,
    setScrollOffset,
    setZoom,
  } = useTimelineStore()

  const pxPerDay = PX_PER_DAY[zoomLevel]

  // Earliest phase date = x=0 of the timeline, fallback = start of current month
  const timelineStartDate = useMemo(() => {
    if (project.phases.length === 0) {
      const d = new Date()
      d.setDate(1)
      return d.toISOString().split('T')[0]
    }
    return [...project.phases].sort((a, b) => a.startDate.localeCompare(b.startDate))[0].startDate
  }, [project.phases])

  // Auto-scroll to today on first mount
  useEffect(() => {
    const todayOffset = diffDays(timelineStartDate, new Date().toISOString().split('T')[0])
    const scrollTarget = Math.max(0, todayOffset - 7)
    setScrollOffset(scrollTarget)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timelineStartDate])

  // Resize observer
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    setContainerWidth(el.offsetWidth)
    const ro = new ResizeObserver(([entry]) => setContainerWidth(entry.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // ── Pointer drag ──────────────────────────────────────────────────────────
  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!drag) return
      const containerLeft = containerRef.current?.getBoundingClientRect().left ?? 0
      const cursorPx = e.clientX - containerLeft
      updateDrag(cursorPx)

      const draggingPhase = project.phases.find((p) => p.id === drag.phaseId)
      if (!draggingPhase) return

      const newStart = computeNewStartDate(cursorPx, drag.cursorOffsetPx, scrollOffsetDays, zoomLevel, timelineStartDate)
      const duration = diffDays(draggingPhase.startDate, draggingPhase.endDate)
      const newEnd = addDays(newStart, duration)

      const updatedPhases: Phase[] = project.phases.map((p) =>
        p.id === drag.phaseId ? { ...p, startDate: newStart, endDate: newEnd } : p
      )
      setConflicts(resolveConflicts(updatedPhases, drag.phaseId))
    },
    [drag, scrollOffsetDays, zoomLevel, project.phases, timelineStartDate, updateDrag, setConflicts]
  )

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!drag) return
      const containerLeft = containerRef.current?.getBoundingClientRect().left ?? 0
      const cursorPx = e.clientX - containerLeft

      const draggingPhase = project.phases.find((p) => p.id === drag.phaseId)
      if (draggingPhase) {
        const newStart = computeNewStartDate(cursorPx, drag.cursorOffsetPx, scrollOffsetDays, zoomLevel, timelineStartDate)
        const duration = diffDays(draggingPhase.startDate, draggingPhase.endDate)
        onPhaseMoved(drag.phaseId, newStart, addDays(newStart, duration))
      }
      commitDrag()
    },
    [drag, scrollOffsetDays, zoomLevel, project.phases, timelineStartDate, onPhaseMoved, commitDrag]
  )

  // ── Pinch to zoom ─────────────────────────────────────────────────────────
  const lastPinchRef = useRef<number | null>(null)
  const swipeStartXRef = useRef<number | null>(null)
  const swipeVelocityRef = useRef(0)
  const inertiaRef = useRef<number>(0)

  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 1) {
      swipeStartXRef.current = e.touches[0].clientX
      swipeVelocityRef.current = 0
      cancelAnimationFrame(inertiaRef.current)
    }
  }, [])

  const handleTouchMove = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      if (e.touches.length === 2) {
        const t1 = e.touches[0], t2 = e.touches[1]
        const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY)
        if (lastPinchRef.current !== null) {
          const delta = dist - lastPinchRef.current
          if (Math.abs(delta) > 12) {
            const levels = ['month', 'week', 'day'] as const
            const idx = levels.indexOf(zoomLevel)
            if (delta > 0 && idx < levels.length - 1) setZoom(levels[idx + 1])
            if (delta < 0 && idx > 0) setZoom(levels[idx - 1])
            lastPinchRef.current = dist
          }
        } else {
          lastPinchRef.current = dist
        }
        return
      }
      if (e.touches.length === 1 && swipeStartXRef.current !== null) {
        const delta = swipeStartXRef.current - e.touches[0].clientX
        swipeVelocityRef.current = delta
        swipeStartXRef.current = e.touches[0].clientX
        setScrollOffset(Math.max(0, useTimelineStore.getState().scrollOffsetDays + delta / pxPerDay))
      }
    },
    [zoomLevel, pxPerDay, setZoom, setScrollOffset]
  )

  const handleTouchEnd = useCallback(() => {
    lastPinchRef.current = null
    let velocity = swipeVelocityRef.current
    const animate = () => {
      if (Math.abs(velocity) < 0.3) return
      velocity *= 0.91
      setScrollOffset(Math.max(0, useTimelineStore.getState().scrollOffsetDays + velocity / pxPerDay))
      inertiaRef.current = requestAnimationFrame(animate)
    }
    inertiaRef.current = requestAnimationFrame(animate)
    swipeStartXRef.current = null
  }, [pxPerDay, setScrollOffset])

  // ── Ctrl+Scroll = zoom, plain scroll = pan ────────────────────────────────
  const handleWheel = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      e.preventDefault()
      if (e.ctrlKey || e.metaKey) {
        const levels = ['month', 'week', 'day'] as const
        const idx = levels.indexOf(zoomLevel)
        if (e.deltaY < 0 && idx < levels.length - 1) setZoom(levels[idx + 1])
        if (e.deltaY > 0 && idx > 0) setZoom(levels[idx - 1])
      } else {
        setScrollOffset(Math.max(0, scrollOffsetDays + (e.deltaX || e.deltaY) / pxPerDay))
      }
    },
    [zoomLevel, scrollOffsetDays, pxPerDay, setZoom, setScrollOffset]
  )

  const ROW_HEIGHT = 52
  const totalHeight = Math.max(project.phases.length * ROW_HEIGHT + 16, 100)

  return (
    <div className="flex flex-col rounded-2xl border border-gray-200 bg-white overflow-hidden shadow-sm">
      {/* Toolbar */}
      <div className="flex items-center justify-between border-b border-gray-100 px-3 py-1.5 bg-gray-50/50">
        <TimelineZoomControls />

        {/* Navigation arrows */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setScrollOffset(Math.max(0, scrollOffsetDays - (zoomLevel === 'day' ? 7 : zoomLevel === 'week' ? 30 : 90)))}
            className="rounded-md p-1.5 text-gray-500 hover:bg-gray-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors"
            aria-label={isEn ? 'Previous' : 'Anterior'}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
            </svg>
          </button>
          <button
            onClick={() => {
              const todayOffset = diffDays(timelineStartDate, new Date().toISOString().split('T')[0])
              setScrollOffset(Math.max(0, todayOffset - 7))
            }}
            className="rounded-md px-2.5 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors"
          >
            {isEn ? 'Today' : 'Hoy'}
          </button>
          <button
            onClick={() => setScrollOffset(scrollOffsetDays + (zoomLevel === 'day' ? 7 : zoomLevel === 'week' ? 30 : 90))}
            className="rounded-md p-1.5 text-gray-500 hover:bg-gray-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors"
            aria-label={isEn ? 'Next' : 'Siguiente'}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
            </svg>
          </button>
        </div>
      </div>

      {/* Grid + phases */}
      <div
        ref={containerRef}
        className="relative overflow-hidden select-none"
        style={{ minHeight: totalHeight + 52 }}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={cancelDrag}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onWheel={handleWheel}
      >
        <TimelineAxis
          startDate={timelineStartDate}
          zoom={zoomLevel}
          scrollOffsetDays={scrollOffsetDays}
          pxPerDay={pxPerDay}
          containerWidth={containerWidth}
        />

        {/* Phase rows */}
        <div style={{ position: 'relative', height: totalHeight }}>
          {/* Row guides */}
          {project.phases.map((_, row) => (
            <div
              key={row}
              className="absolute left-0 right-0 border-b border-gray-50"
              style={{ top: row * ROW_HEIGHT, height: ROW_HEIGHT }}
            />
          ))}

          {project.phases.map((phase, row) => {
            const conflict = conflicts.find((c) => c.phaseId === phase.id)
            return (
              <TimelinePhaseBlock
                key={phase.id}
                phase={phase}
                row={row}
                zoom={zoomLevel}
                timelineStartDate={timelineStartDate}
                scrollOffsetDays={scrollOffsetDays}
                isDragging={drag?.phaseId === phase.id}
                pushDays={conflict?.pushDays ?? 0}
                canEdit={canEdit}
                onDragStart={(cursorOffsetPx) =>
                  beginDrag({
                    phaseId: phase.id,
                    cursorOffsetPx,
                    currentPositionPx: 0,
                    originalStartDate: phase.startDate,
                    originalEndDate: phase.endDate,
                  })
                }
                onEdit={onPhaseEdit}
                onDelete={onPhaseDelete}
                onDuplicate={onPhaseDuplicate}
              />
            )
          })}

          {project.phases.length === 0 && (
            <div className="flex h-full items-center justify-center text-sm text-gray-400">
              {isEn ? 'No phases yet. Use "Add phase" to get started.' : 'Sin fases. Usá "Agregar fase" para comenzar.'}
            </div>
          )}
        </div>
      </div>

      {/* Row labels sidebar overlay */}
      {project.phases.length > 0 && (
        <div className="absolute left-0 top-[90px] pointer-events-none" style={{ width: 0 }}>
          {project.phases.map((phase, row) => (
            <div
              key={phase.id}
              className="absolute flex items-center"
              style={{ top: row * ROW_HEIGHT + 8, height: 36 }}
            />
          ))}
        </div>
      )}
    </div>
  )
}
