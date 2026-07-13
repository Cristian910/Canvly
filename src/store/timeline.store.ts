import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import type { TimelineViewState, ZoomLevel, DragState, ResizeState, PhaseConflict } from '@/types'

interface TimelineStore extends TimelineViewState {
  setZoom: (level: ZoomLevel) => void
  setScrollOffset: (days: number) => void
  beginDrag: (state: DragState) => void
  updateDrag: (currentPositionPx: number) => void
  commitDrag: () => void
  cancelDrag: () => void
  beginResize: (state: ResizeState) => void
  commitResize: () => void
  setConflicts: (conflicts: PhaseConflict[]) => void
  setActiveProject: (id: string | null) => void
}

export const useTimelineStore = create<TimelineStore>()(
  subscribeWithSelector((set) => ({
    zoomLevel: 'week',
    scrollOffsetDays: 0,
    drag: null,
    resize: null,
    conflicts: [],
    activeProjectId: null,

    setZoom: (level) => set({ zoomLevel: level }),
    setScrollOffset: (days) => set({ scrollOffsetDays: Math.max(0, days) }),

    beginDrag: (dragState) => set({ drag: dragState }),
    updateDrag: (currentPositionPx) =>
      set((s) => (s.drag ? { drag: { ...s.drag, currentPositionPx } } : {})),
    commitDrag: () => set({ drag: null, conflicts: [] }),
    cancelDrag: () => set({ drag: null, conflicts: [] }),

    beginResize: (resizeState) => set({ resize: resizeState }),
    commitResize: () => set({ resize: null }),

    setConflicts: (conflicts) => set({ conflicts }),
    setActiveProject: (id) => set({ activeProjectId: id }),
  }))
)
