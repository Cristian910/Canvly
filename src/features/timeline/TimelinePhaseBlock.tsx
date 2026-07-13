import { useCallback, useEffect } from 'react'
import { motion, useSpring } from 'framer-motion'
import { daysToPx, diffDays } from '@/core/timeline/snap'
import { ContextMenu, type ContextMenuItem } from '@/headless/ContextMenu/ContextMenu'
import type { Phase, ZoomLevel } from '@/types'

const DRAG_SPRING = { stiffness: 300, damping: 30, mass: 0.8 }
const PUSH_SPRING = { stiffness: 120, damping: 20, mass: 1 }

const PX_PER_DAY: Record<string, number> = { day: 120, week: 40, month: 14 }

interface TimelinePhaseBlockProps {
  phase: Phase
  row: number
  zoom: ZoomLevel
  timelineStartDate: string
  scrollOffsetDays: number
  isDragging: boolean
  pushDays: number
  canEdit: boolean
  onDragStart: (cursorOffsetPx: number) => void
  onEdit: (phaseId: string) => void
  onDelete: (phaseId: string) => void
  onDuplicate: (phaseId: string) => void
}

export function TimelinePhaseBlock({
  phase,
  row,
  zoom,
  timelineStartDate,
  scrollOffsetDays,
  isDragging,
  pushDays,
  canEdit,
  onDragStart,
  onEdit,
  onDelete,
  onDuplicate,
}: TimelinePhaseBlockProps) {
  const pxPerDay = PX_PER_DAY[zoom]

  const startOffset = diffDays(timelineStartDate, phase.startDate)
  const duration = diffDays(phase.startDate, phase.endDate)

  const baseX = (startOffset - scrollOffsetDays) * pxPerDay
  const width = Math.max(duration * pxPerDay, 40)
  const y = row * 56 + 8

  const pushX = useSpring(0, PUSH_SPRING)

  useEffect(() => {
    pushX.set(daysToPx(pushDays, zoom))
  }, [pushDays, zoom, pushX])

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!canEdit) return
      e.stopPropagation()
      e.currentTarget.setPointerCapture(e.pointerId)
      const rect = e.currentTarget.getBoundingClientRect()
      onDragStart(e.clientX - rect.left)
    },
    [canEdit, onDragStart]
  )

  const isEn = localStorage.getItem('canvly-locale') === 'en'

  const contextItems: ContextMenuItem[] = [
    { id: 'edit', label: isEn ? 'Edit phase' : 'Editar fase', icon: <EditIcon />, onSelect: () => onEdit(phase.id) },
    { id: 'duplicate', label: isEn ? 'Duplicate phase' : 'Duplicar fase', icon: <DuplicateIcon />, onSelect: () => onDuplicate(phase.id) },
    { id: 'delete', label: isEn ? 'Delete phase' : 'Eliminar fase', icon: <TrashIcon />, destructive: true, onSelect: () => onDelete(phase.id) },
  ]

  const blockStyle: React.CSSProperties = {
    position: 'absolute',
    top: y,
    left: baseX,
    width,
    backgroundColor: phase.color,
  }

  const block = (
    <motion.div
      layoutId={`phase-${phase.id}`}
      style={{ ...blockStyle, x: pushX }}
      animate={{
        opacity: isDragging ? 0.65 : 1,
        scale: isDragging ? 1.025 : 1,
        zIndex: isDragging ? 50 : 1,
        boxShadow: isDragging ? '0 8px 24px rgba(0,0,0,0.18)' : '0 1px 3px rgba(0,0,0,0.08)',
      }}
      transition={isDragging ? DRAG_SPRING : { duration: 0.15 }}
      className="group flex h-10 cursor-grab items-center rounded-lg px-3 text-sm font-medium text-white active:cursor-grabbing"
      onPointerDown={handlePointerDown}
      role="button"
      tabIndex={0}
      aria-label={isEn ? `Phase ${phase.name}: ${phase.startDate} to ${phase.endDate}` : `Fase ${phase.name}: ${phase.startDate} a ${phase.endDate}`}
    >
      <span className="truncate">{phase.name}</span>
      <StatusDot status={phase.status} />
      {canEdit && (
        <>
          <ResizeHandle side="left" />
          <ResizeHandle side="right" />
        </>
      )}
    </motion.div>
  )

  if (!canEdit) return block
  return <ContextMenu items={contextItems}>{block}</ContextMenu>
}

function ResizeHandle({ side }: { side: 'left' | 'right' }) {
  return (
    <div
      className={`absolute top-0 ${side === 'left' ? 'left-0 cursor-w-resize' : 'right-0 cursor-e-resize'} h-full w-2.5 opacity-0 transition-opacity group-hover:opacity-100`}
      aria-hidden="true"
    >
      <div className="absolute inset-y-2 inset-x-1 rounded-sm bg-white/30" />
    </div>
  )
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-gray-300', in_progress: 'bg-blue-300', blocked: 'bg-red-400', completed: 'bg-green-400',
}

function StatusDot({ status }: { status: string }) {
  return <span className={`ml-2 h-1.5 w-1.5 flex-shrink-0 rounded-full ${STATUS_COLORS[status] ?? 'bg-gray-300'}`} aria-hidden="true" />
}

function EditIcon() {
  return <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
}
function DuplicateIcon() {
  return <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
}
function TrashIcon() {
  return <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
}
