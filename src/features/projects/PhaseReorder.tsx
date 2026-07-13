import {
  DndContext, closestCenter, PointerSensor, useSensor, useSensors, type DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove, SortableContext, useSortable, verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { motion } from 'framer-motion'
import type { Phase } from '@/types'

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-gray-100 text-gray-600',
  in_progress: 'bg-blue-100 text-blue-700',
  blocked: 'bg-red-100 text-red-600',
  completed: 'bg-green-100 text-green-700',
}
const STATUS_LABELS: Record<string, Record<string, string>> = {
  pending:     { es: 'Pendiente',   en: 'Pending'     },
  in_progress: { es: 'En progreso', en: 'In progress' },
  blocked:     { es: 'Bloqueada',   en: 'Blocked'     },
  completed:   { es: 'Completada',  en: 'Completed'   },
}

interface PhaseReorderProps {
  phases: Phase[]
  onReorder: (phases: Phase[]) => void
  onEdit: (phase: Phase) => void
  onDelete: (id: string) => void
}

export function PhaseReorder({ phases, onReorder, onEdit, onDelete }: PhaseReorderProps) {
  const isEn = localStorage.getItem('canvly-locale') === 'en'
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }))

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIdx = phases.findIndex(p => p.id === active.id)
    const newIdx = phases.findIndex(p => p.id === over.id)
    onReorder(arrayMove(phases, oldIdx, newIdx).map((p, i) => ({ ...p, order: i })))
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={phases.map(p => p.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-2">
          {phases.length === 0 && (
            <div className="rounded-xl border border-dashed border-gray-200 p-6 text-center text-sm text-gray-400">
              {isEn ? 'No phases yet.' : 'Sin fases todavía.'}
            </div>
          )}
          {phases.map((phase, i) => (
            <SortableRow key={phase.id} phase={phase} index={i} phases={phases} isEn={isEn} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}

function SortableRow({ phase, index, phases, isEn, onEdit, onDelete }: {
  phase: Phase; index: number; phases: Phase[]; isEn: boolean
  onEdit: (p: Phase) => void; onDelete: (id: string) => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: phase.id })
  const style = { transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 50 : undefined }

  const depNames = phase.dependsOn.map(id => phases.find(p => p.id === id)?.name).filter(Boolean)

  return (
    <motion.div ref={setNodeRef} style={style}
      initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.04 }}
      className={`flex items-center gap-3 rounded-xl border bg-white px-4 py-3 transition-shadow ${isDragging ? 'shadow-xl border-indigo-300' : 'border-gray-200 shadow-sm'}`}>
      {/* Drag handle */}
      <button {...attributes} {...listeners}
        className="flex-shrink-0 cursor-grab active:cursor-grabbing text-gray-300 hover:text-gray-500 focus:outline-none touch-none"
        aria-label={isEn ? 'Drag to reorder' : 'Arrastrá para reordenar'}>
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 9h16.5m-16.5 6.75h16.5" />
        </svg>
      </button>
      <div className="h-3.5 w-3.5 flex-shrink-0 rounded-full" style={{ backgroundColor: phase.color }} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="font-medium text-gray-900 text-sm">{phase.name}</p>
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${STATUS_COLORS[phase.status]}`}>
            {STATUS_LABELS[phase.status]?.[isEn ? 'en' : 'es']}
          </span>
          {depNames.length > 0 && (
            <span className="text-[10px] text-gray-400">↳ {isEn ? 'after' : 'después de'} {depNames.join(', ')}</span>
          )}
        </div>
        <p className="text-xs text-gray-400 mt-0.5">{phase.startDate} → {phase.endDate}</p>
      </div>
      <div className="flex items-center gap-1">
        <button onClick={() => onEdit(phase)} className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 focus:outline-none transition-colors" aria-label="Edit">
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487z" /></svg>
        </button>
        <button onClick={() => onDelete(phase.id)} className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-500 focus:outline-none transition-colors" aria-label="Delete">
          <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
        </button>
      </div>
    </motion.div>
  )
}
