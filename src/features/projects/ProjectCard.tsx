import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLocale } from '@/core/i18n/useLocale'
import type { Project } from '@/types'

interface ProjectCardProps {
  project: Project
  onClick: () => void
}

const STATUS_STYLES_ES: Record<string, { bg: string; text: string; label: string }> = {
  draft: { bg: 'bg-gray-100', text: 'text-gray-600', label: 'Borrador' },
  active: { bg: 'bg-blue-50', text: 'text-blue-700', label: 'Activo' },
  in_review: { bg: 'bg-amber-50', text: 'text-amber-700', label: 'En revisión' },
  completed: { bg: 'bg-green-50', text: 'text-green-700', label: 'Completado' },
  archived: { bg: 'bg-gray-50', text: 'text-gray-400', label: 'Archivado' },
}
const STATUS_STYLES_EN: Record<string, { bg: string; text: string; label: string }> = {
  draft: { bg: 'bg-gray-100', text: 'text-gray-600', label: 'Draft' },
  active: { bg: 'bg-blue-50', text: 'text-blue-700', label: 'Active' },
  in_review: { bg: 'bg-amber-50', text: 'text-amber-700', label: 'In review' },
  completed: { bg: 'bg-green-50', text: 'text-green-700', label: 'Completed' },
  archived: { bg: 'bg-gray-50', text: 'text-gray-400', label: 'Archived' },
}

export function ProjectCard({ project, onClick }: ProjectCardProps) {
  const [expanded, setExpanded] = useState(false)
  const { formatCurrency, formatDate } = useLocale()
  const isEn = localStorage.getItem('canvly-locale') === 'en'
  const status = (isEn ? STATUS_STYLES_EN : STATUS_STYLES_ES)[project.status] ?? STATUS_STYLES_ES.draft

  const completedPhases = project.phases.filter((p) => p.status === 'completed').length
  const progress =
    project.phases.length > 0 ? (completedPhases / project.phases.length) * 100 : 0

  return (
    <article
      className="mx-4 mb-3 overflow-hidden rounded-xl border border-gray-200 bg-white transition-shadow hover:shadow-md"
      aria-label={isEn ? `Project ${project.name}` : `Proyecto ${project.name}`}
    >
      {/* Header row */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <button
              onClick={onClick}
              className="block text-left w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded"
            >
              <h3 className="truncate font-semibold text-gray-900">{project.name}</h3>
              <p className="mt-0.5 text-sm text-gray-500">{project.client.name}</p>
            </button>
          </div>

          <div className="flex flex-shrink-0 items-center gap-2">
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${status.bg} ${status.text}`}>
              {status.label}
            </span>
            <button
              onClick={() => setExpanded((e) => !e)}
              aria-expanded={expanded}
              aria-controls={`phases-${project.id}`}
              className="
                rounded-md p-1 text-gray-400 transition-colors
                hover:bg-gray-100 hover:text-gray-600
                focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500
              "
              aria-label={expanded ? (isEn ? 'Collapse phases' : 'Colapsar fases') : (isEn ? 'View phases' : 'Ver fases')}
            >
              <motion.svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
                animate={{ rotate: expanded ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </motion.svg>
            </button>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-3">
          <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
            <span>{completedPhases}/{project.phases.length} {isEn ? 'phases' : 'fases'}</span>
            <span>{formatCurrency(project.budget, project.currency)}</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-gray-100" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
            <div
              className="h-full rounded-full bg-indigo-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="mt-2 flex items-center gap-3 text-xs text-gray-400">
          <span>{isEn ? 'Start' : 'Inicio'}: {formatDate(project.startDate)}</span>
          {project.endDate && <span>{isEn ? 'End' : 'Fin'}: {formatDate(project.endDate)}</span>}
        </div>
      </div>

      {/* Expanded phases */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            id={`phases-${project.id}`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeInOut' }}
            className="overflow-hidden border-t border-gray-100"
          >
            <div className="px-4 py-3 space-y-2">
              {project.phases.map((phase) => (
                <div key={phase.id} className="flex items-center gap-2.5 text-sm">
                  <span
                    className="h-2 w-2 flex-shrink-0 rounded-full"
                    style={{ backgroundColor: phase.color }}
                    aria-hidden="true"
                  />
                  <span className="flex-1 truncate text-gray-700">{phase.name}</span>
                  <span className="text-xs text-gray-400">{phase.startDate} → {phase.endDate}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  )
}
