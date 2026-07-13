import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useLocale } from '@/core/i18n/useLocale'
import type { Project, ProjectStatus } from '@/types'

interface KanbanViewProps {
  projects: Project[]
}

const COLUMNS: { status: ProjectStatus; label: string; labelEn: string; color: string; bg: string }[] = [
  { status: 'draft',     label: 'Borrador',    labelEn: 'Draft',       color: 'text-gray-600',  bg: 'bg-gray-50'   },
  { status: 'active',    label: 'Activo',      labelEn: 'Active',      color: 'text-blue-700',  bg: 'bg-blue-50'   },
  { status: 'in_review', label: 'En revisión', labelEn: 'In Review',   color: 'text-amber-700', bg: 'bg-amber-50'  },
  { status: 'completed', label: 'Completado',  labelEn: 'Completed',   color: 'text-green-700', bg: 'bg-green-50'  },
]

export function KanbanView({ projects }: KanbanViewProps) {
  const navigate = useNavigate()
  const { formatCurrency } = useLocale()
  const isEn = localStorage.getItem('canvly-locale') === 'en'

  return (
    <div className="flex h-full gap-4 overflow-x-auto p-6">
      {COLUMNS.map((col, ci) => {
        const colProjects = projects.filter(p => p.status === col.status)
        return (
          <div key={col.status} className="flex w-72 flex-shrink-0 flex-col">
            {/* Column header */}
            <div className={`mb-3 flex items-center justify-between rounded-xl px-3 py-2 ${col.bg}`}>
              <span className={`text-sm font-semibold ${col.color}`}>
                {isEn ? col.labelEn : col.label}
              </span>
              <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${col.bg} ${col.color} border border-current/20`}>
                {colProjects.length}
              </span>
            </div>

            {/* Cards */}
            <div className="flex flex-1 flex-col gap-2 overflow-y-auto">
              {colProjects.map((project, i) => {
                const completedPhases = project.phases.filter(p => p.status === 'completed').length
                const progress = project.phases.length > 0 ? Math.round((completedPhases / project.phases.length) * 100) : 0
                const pendingDeliveries = project.deliveries.filter(d => d.approvalStatus === 'pending').length

                return (
                  <motion.button
                    key={project.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: (ci * 0.05) + (i * 0.04) }}
                    onClick={() => navigate(`/app/projects/${project.id}`)}
                    className="rounded-xl border border-gray-200 bg-white p-4 text-left shadow-sm hover:border-indigo-200 hover:shadow-md transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  >
                    {/* Client tag */}
                    <div className="mb-2 flex items-center gap-1.5">
                      <div className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-100 text-[10px] font-bold text-indigo-600 flex-shrink-0">
                        {project.client.name.charAt(0)}
                      </div>
                      <span className="truncate text-xs text-gray-400">{project.client.name}</span>
                    </div>

                    <p className="font-semibold text-gray-900 text-sm leading-snug">{project.name}</p>

                    {/* Progress bar */}
                    {project.phases.length > 0 && (
                      <div className="mt-3">
                        <div className="mb-1 flex items-center justify-between">
                          <span className="text-[10px] text-gray-400">{completedPhases}/{project.phases.length} {isEn ? 'phases' : 'fases'}</span>
                          <span className="text-[10px] font-semibold text-gray-600">{progress}%</span>
                        </div>
                        <div className="h-1 w-full rounded-full bg-gray-100">
                          <div
                            className="h-full rounded-full bg-indigo-500 transition-all duration-500"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {/* Phase color chips */}
                    {project.phases.length > 0 && (
                      <div className="mt-2.5 flex gap-1 overflow-hidden">
                        {project.phases.slice(0, 6).map(ph => (
                          <div
                            key={ph.id}
                            className="h-1.5 flex-1 rounded-full opacity-80"
                            style={{ backgroundColor: ph.color }}
                            title={ph.name}
                          />
                        ))}
                      </div>
                    )}

                    {/* Footer */}
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-xs font-semibold text-gray-700">
                        {formatCurrency(project.budget, project.currency)}
                      </span>
                      <div className="flex items-center gap-2">
                        {pendingDeliveries > 0 && (
                          <span className="flex items-center gap-0.5 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                            ⏳ {pendingDeliveries}
                          </span>
                        )}
                        {project.endDate && (
                          <span className="text-[10px] text-gray-400">
                            {new Date(project.endDate).toLocaleDateString(isEn ? 'en-US' : 'es-AR', { day: 'numeric', month: 'short' })}
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.button>
                )
              })}

              {colProjects.length === 0 && (
                <div className="rounded-xl border-2 border-dashed border-gray-100 p-6 text-center">
                  <p className="text-xs text-gray-300">{isEn ? 'No projects' : 'Sin proyectos'}</p>
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
