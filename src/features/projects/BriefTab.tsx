import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { Project, Phase } from '@/types'
import { useLocale } from '@/core/i18n/useLocale'

interface BriefTabProps {
  project: Project
  onProjectUpdate: (updated: Project) => void
  canEdit: boolean
}

const STATUS_LABELS_ES: Record<string, string> = {
  draft: 'Borrador', active: 'Activo', in_review: 'En revisión', completed: 'Completado', archived: 'Archivado',
}
const STATUS_LABELS_EN: Record<string, string> = {
  draft: 'Draft', active: 'Active', in_review: 'In review', completed: 'Completed', archived: 'Archived',
}

export function BriefTab({ project, onProjectUpdate, canEdit }: BriefTabProps) {
  const { formatDate, formatCurrency } = useLocale()
  const isEn = localStorage.getItem('canvly-locale') === 'en'
  const STATUS_LABELS = isEn ? STATUS_LABELS_EN : STATUS_LABELS_ES
  const [editingDesc, setEditingDesc] = useState(false)
  const [description, setDescription] = useState(project.description)

  const completedPhases = project.phases.filter((p) => p.status === 'completed').length
  const progress = project.phases.length > 0
    ? Math.round((completedPhases / project.phases.length) * 100)
    : 0

  const handleSaveDesc = () => {
    onProjectUpdate({ ...project, description })
    setEditingDesc(false)
  }

  const phasesByStatus: Record<string, Phase[]> = {
    completed: project.phases.filter((p) => p.status === 'completed'),
    in_progress: project.phases.filter((p) => p.status === 'in_progress'),
    pending: project.phases.filter((p) => p.status === 'pending'),
    blocked: project.phases.filter((p) => p.status === 'blocked'),
  }

  const PHASE_STATUS_WORD: Record<string, string> = isEn
    ? { completed: 'completed', in_progress: 'in progress', blocked: 'blocked', pending: 'pending' }
    : { completed: 'completada', in_progress: 'en progreso', blocked: 'bloqueada', pending: 'pendiente' }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {/* Left column — description + phases */}
      <div className="space-y-4 lg:col-span-2">
        {/* Description */}
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-900">{isEn ? 'Project description' : 'Descripción del proyecto'}</h3>
            {canEdit && !editingDesc && (
              <button
                onClick={() => setEditingDesc(true)}
                className="rounded-md px-2 py-1 text-xs text-indigo-600 hover:bg-indigo-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors"
              >
                {isEn ? 'Edit' : 'Editar'}
              </button>
            )}
          </div>

          <AnimatePresence mode="wait">
            {editingDesc ? (
              <motion.div
                key="editing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-2"
              >
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  autoFocus
                  className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => { setDescription(project.description); setEditingDesc(false) }}
                    className="rounded-lg px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 focus:outline-none transition-colors"
                  >
                    {isEn ? 'Cancel' : 'Cancelar'}
                  </button>
                  <button
                    onClick={handleSaveDesc}
                    className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors"
                  >
                    {isEn ? 'Save' : 'Guardar'}
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.p
                key="display"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-sm leading-relaxed text-gray-600"
              >
                {description || <span className="text-gray-400 italic">{isEn ? 'No description' : 'Sin descripción'}</span>}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Phase breakdown */}
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <h3 className="mb-4 text-sm font-semibold text-gray-900">{isEn ? 'Phase summary' : 'Resumen de fases'}</h3>
          <div className="space-y-3">
            {project.phases.map((phase) => {
              const duration = Math.round(
                (new Date(phase.endDate).getTime() - new Date(phase.startDate).getTime()) / 86400000
              )
              return (
                <div key={phase.id} className="flex items-center gap-3">
                  <div
                    className="h-9 w-1 flex-shrink-0 rounded-full"
                    style={{ backgroundColor: phase.color }}
                    aria-hidden="true"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-medium text-gray-900">{phase.name}</p>
                      <StatusPill status={phase.status} isEn={isEn} />
                    </div>
                    <p className="text-xs text-gray-400">
                      {formatDate(phase.startDate)} → {formatDate(phase.endDate)}
                      {' · '}{duration} {isEn ? `day${duration !== 1 ? 's' : ''}` : `día${duration !== 1 ? 's' : ''}`}
                    </p>
                    {phase.description && (
                      <p className="mt-0.5 text-xs text-gray-500 line-clamp-1">{phase.description}</p>
                    )}
                  </div>
                </div>
              )
            })}
            {project.phases.length === 0 && (
              <p className="text-sm text-gray-400">{isEn ? 'No phases yet' : 'Sin fases todavía'}</p>
            )}
          </div>
        </div>
      </div>

      {/* Right column — metadata */}
      <div className="space-y-4">
        {/* Progress card */}
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <h3 className="mb-3 text-sm font-semibold text-gray-900">{isEn ? 'Progress' : 'Progreso'}</h3>
          <div className="flex items-end justify-between mb-2">
            <p className="text-3xl font-bold text-gray-900">{progress}%</p>
            <p className="text-xs text-gray-400">{completedPhases}/{project.phases.length} {isEn ? 'phases' : 'fases'}</p>
          </div>
          <div className="h-2 w-full rounded-full bg-gray-100">
            <motion.div
              className="h-full rounded-full bg-indigo-500"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            {Object.entries(phasesByStatus).map(([status, phases]) =>
              phases.length > 0 ? (
                <div key={status} className="flex items-center gap-1.5">
                  <StatusDot status={status} />
                  <span className="text-gray-500">
                    {phases.length} {PHASE_STATUS_WORD[status]}{!isEn && phases.length > 1 ? 's' : ''}
                  </span>
                </div>
              ) : null
            )}
          </div>
        </div>

        {/* Details */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 space-y-4">
          <h3 className="text-sm font-semibold text-gray-900">{isEn ? 'Details' : 'Detalles'}</h3>

          <DetailRow label={isEn ? 'Client' : 'Cliente'} value={project.client.name} />
          {project.client.company && <DetailRow label={isEn ? 'Company' : 'Empresa'} value={project.client.company} />}
          <DetailRow label="Email" value={project.client.email} />
          <DetailRow label={isEn ? 'Status' : 'Estado'} value={STATUS_LABELS[project.status] ?? project.status} />
          <DetailRow label={isEn ? 'Budget' : 'Presupuesto'} value={formatCurrency(project.budget, project.currency)} />
          <DetailRow label={isEn ? 'Start' : 'Inicio'} value={formatDate(project.startDate)} />
          {project.endDate && <DetailRow label={isEn ? 'End' : 'Cierre'} value={formatDate(project.endDate)} />}
          <DetailRow label={isEn ? 'Deliveries' : 'Entregas'} value={isEn ? `${project.deliveries.length} deliver${project.deliveries.length !== 1 ? 'ies' : 'y'}` : `${project.deliveries.length} entrega${project.deliveries.length !== 1 ? 's' : ''}`} />
        </div>
      </div>
    </div>
  )
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <p className="flex-shrink-0 text-xs text-gray-400">{label}</p>
      <p className="text-right text-xs font-medium text-gray-700 break-all">{value}</p>
    </div>
  )
}

const STATUS_PILL_ES: Record<string, { bg: string; text: string; label: string }> = {
  pending: { bg: 'bg-gray-100', text: 'text-gray-500', label: 'Pendiente' },
  in_progress: { bg: 'bg-blue-50', text: 'text-blue-700', label: 'En progreso' },
  blocked: { bg: 'bg-red-50', text: 'text-red-600', label: 'Bloqueada' },
  completed: { bg: 'bg-green-50', text: 'text-green-700', label: 'Completada' },
}
const STATUS_PILL_EN: Record<string, { bg: string; text: string; label: string }> = {
  pending: { bg: 'bg-gray-100', text: 'text-gray-500', label: 'Pending' },
  in_progress: { bg: 'bg-blue-50', text: 'text-blue-700', label: 'In progress' },
  blocked: { bg: 'bg-red-50', text: 'text-red-600', label: 'Blocked' },
  completed: { bg: 'bg-green-50', text: 'text-green-700', label: 'Completed' },
}

function StatusPill({ status, isEn }: { status: string; isEn: boolean }) {
  const table = isEn ? STATUS_PILL_EN : STATUS_PILL_ES
  const s = table[status] ?? table.pending
  return (
    <span className={`flex-shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${s.bg} ${s.text}`}>
      {s.label}
    </span>
  )
}

const STATUS_DOT_COLORS: Record<string, string> = {
  completed: 'bg-green-500',
  in_progress: 'bg-blue-500',
  blocked: 'bg-red-500',
  pending: 'bg-gray-300',
}

function StatusDot({ status }: { status: string }) {
  return <span className={`h-2 w-2 flex-shrink-0 rounded-full ${STATUS_DOT_COLORS[status] ?? 'bg-gray-300'}`} />
}
