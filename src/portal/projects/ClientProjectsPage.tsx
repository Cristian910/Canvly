import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/store/auth.store'
import { MOCK_PROJECTS } from '@/mocks/data'
import { useLocale } from '@/core/i18n/useLocale'
import type { ProjectStatus } from '@/types'

const STATUS_LABELS_ES: Record<ProjectStatus, { label: string; color: string }> = {
  draft: { label: 'Pendiente de inicio', color: 'text-gray-500' },
  active: { label: 'En progreso', color: 'text-blue-600' },
  in_review: { label: 'Esperando tu aprobación', color: 'text-amber-600' },
  completed: { label: 'Completado', color: 'text-green-600' },
  archived: { label: 'Archivado', color: 'text-gray-400' },
}
const STATUS_LABELS_EN: Record<ProjectStatus, { label: string; color: string }> = {
  draft: { label: 'Not started yet', color: 'text-gray-500' },
  active: { label: 'In progress', color: 'text-blue-600' },
  in_review: { label: 'Awaiting your approval', color: 'text-amber-600' },
  completed: { label: 'Completed', color: 'text-green-600' },
  archived: { label: 'Archived', color: 'text-gray-400' },
}

export function ClientProjectsPage() {
  const { user } = useAuthStore()
  const navigate = useNavigate()
  const { formatDate } = useLocale()
  const isEn = localStorage.getItem('canvly-locale') === 'en'
  const STATUS_LABELS = isEn ? STATUS_LABELS_EN : STATUS_LABELS_ES

  // Clients only see their own projects
  const myProjects = MOCK_PROJECTS.filter((p) =>
    user?.projectAccess === 'all'
      ? true
      : (user?.projectAccess as string[] | undefined)?.includes(p.id)
  )

  const pendingApproval = myProjects.filter((p) => p.status === 'in_review')

  return (
    <div className="space-y-8">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          {isEn ? 'Hi' : 'Hola'}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="mt-1 text-gray-500">
          {pendingApproval.length > 0
            ? isEn
              ? `You have ${pendingApproval.length} deliver${pendingApproval.length > 1 ? 'ies' : 'y'} waiting for your approval.`
              : `Tenés ${pendingApproval.length} entrega${pendingApproval.length > 1 ? 's' : ''} esperando tu aprobación.`
            : (isEn ? 'All caught up for now.' : 'Todo al día por ahora.')}
        </p>
      </div>

      {/* Pending approval banner */}
      {pendingApproval.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-amber-200 bg-amber-50 p-4"
          role="alert"
        >
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 mt-0.5">
              <svg className="h-5 w-5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-amber-800">
                {pendingApproval.map((p) => p.name).join(', ')} — {isEn ? 'needs your review' : 'necesita tu revisión'}
              </p>
              <p className="mt-0.5 text-xs text-amber-600">
                {isEn ? 'Click the project to see deliveries and approve them.' : 'Hacé clic en el proyecto para ver las entregas y aprobarlas.'}
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Projects */}
      <section aria-labelledby="projects-heading">
        <h2 id="projects-heading" className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-400">
          {isEn ? 'My projects' : 'Mis proyectos'}
        </h2>

        <div className="space-y-3">
          {myProjects.map((project, i) => {
            const statusInfo = STATUS_LABELS[project.status]
            const completedPhases = project.phases.filter((p) => p.status === 'completed').length
            const progress =
              project.phases.length > 0
                ? Math.round((completedPhases / project.phases.length) * 100)
                : 0

            return (
              <motion.button
                key={project.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06, type: 'spring', stiffness: 300, damping: 28 }}
                onClick={() => navigate(`/portal/projects/${project.id}`)}
                className="
                  w-full rounded-xl border border-gray-200 bg-white p-5 text-left
                  shadow-sm transition-all hover:border-indigo-200 hover:shadow-md
                  focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500
                "
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-gray-900">{project.name}</h3>
                    <p className={`mt-0.5 text-sm font-medium ${statusInfo.color}`}>
                      {statusInfo.label}
                    </p>
                  </div>
                  <svg className="h-5 w-5 flex-shrink-0 text-gray-300 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                  </svg>
                </div>

                {/* Progress */}
                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-xs text-gray-400">
                    <span>{progress}% {isEn ? 'complete' : 'completado'}</span>
                    {project.endDate && (
                      <span>{isEn ? 'Delivery' : 'Entrega'}: {formatDate(project.endDate)}</span>
                    )}
                  </div>
                  <div
                    className="h-1.5 w-full rounded-full bg-gray-100"
                    role="progressbar"
                    aria-valuenow={progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${progress}% ${isEn ? 'complete' : 'completado'}`}
                  >
                    <div
                      className="h-full rounded-full bg-indigo-500 transition-all duration-500"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              </motion.button>
            )
          })}
        </div>
      </section>
    </div>
  )
}
