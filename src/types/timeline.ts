// ─── Timeline Types ───────────────────────────────────────────────────────────

export interface DragState {
  phaseId: string
  cursorOffsetPx: number
  currentPositionPx: number
  originalStartDate: string
  originalEndDate: string
}

export interface ResizeState {
  phaseId: string
  handle: 'left' | 'right'
  originalStartDate: string
  originalEndDate: string
}

export type ZoomLevel = 'day' | 'week' | 'month'

export interface PhaseConflict {
  phaseId: string
  conflictsWith: string
  pushDays: number
}

export interface TimelineViewState {
  zoomLevel: ZoomLevel
  scrollOffsetDays: number
  drag: DragState | null
  resize: ResizeState | null
  conflicts: PhaseConflict[]
  activeProjectId: string | null
}
