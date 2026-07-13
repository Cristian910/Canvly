import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ProjectList } from '@/features/projects/ProjectList'
import { KanbanView } from '@/features/projects/KanbanView'
import { DashboardMetrics } from '@/features/projects/DashboardMetrics'
import { NewProjectModal } from '@/features/projects/NewProjectModal'
import { ContextualHint } from '@/features/onboarding/ContextualHint'
import { useProjectsStore } from '@/store/projects.store'
import type { ProjectStatus } from '@/types'

type ViewMode = 'list' | 'kanban'

export function AgentProjectsPage() {
  const projects = useProjectsStore(s => s.projects)
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'all'>('all')
  const [search, setSearch] = useState('')
  const [showNew, setShowNew] = useState(false)
  const [view, setView] = useState<ViewMode>('list')
  const isEn = localStorage.getItem('canvly-locale') === 'en'

  const STATUS_FILTERS = [
    { value: 'all' as const,        label: isEn ? 'All'         : 'Todos'        },
    { value: 'active' as const,     label: isEn ? 'Active'      : 'Activos'      },
    { value: 'in_review' as const,  label: isEn ? 'In review'   : 'En revisión'  },
    { value: 'completed' as const,  label: isEn ? 'Completed'   : 'Completados'  },
    { value: 'draft' as const,      label: isEn ? 'Draft'       : 'Borrador'     },
    { value: 'archived' as const,   label: isEn ? 'Archived'    : 'Archivados'   },
  ]

  const filtered = useMemo(() =>
    projects.filter(p => {
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter
      const matchesSearch = !search ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.client.name.toLowerCase().includes(search.toLowerCase())
      return matchesStatus && matchesSearch
    }),
    [projects, statusFilter, search]
  )

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="border-b border-gray-200 bg-white px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              {isEn ? 'Projects' : 'Proyectos'}
            </h1>
            <p className="text-sm text-gray-500">
              {filtered.length} {isEn ? 'projects' : 'proyectos'}
            </p>
          </div>
          <ContextualHint
            id="new-project-hint"
            title={isEn ? 'Create your first project' : 'Creá tu primer proyecto'}
            body={isEn ? 'Click here to create a project. Choose a template to pre-populate phases automatically.' : 'Hacé clic aquí para crear un proyecto. Elegí una plantilla para agregar fases automáticamente.'}
            position="bottom"
            delay={1500}
          >
            <button
              onClick={() => setShowNew(true)}
              className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-indigo-200 hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-all"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              {isEn ? 'New project' : 'Nuevo proyecto'}
            </button>
          </ContextualHint>
        </div>

        {/* Controls row */}
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
            <input type="search" placeholder={isEn ? 'Search...' : 'Buscar...'}
              value={search} onChange={e => setSearch(e.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2 pl-9 pr-4 text-sm placeholder:text-gray-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-colors"
            />
          </div>

          {/* Status filters */}
          <div className="flex flex-wrap gap-1">
            {STATUS_FILTERS.map(f => (
              <button key={f.value} onClick={() => setStatusFilter(f.value)} aria-pressed={statusFilter === f.value}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                  statusFilter === f.value ? 'bg-gray-900 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}>
                {f.label}
              </button>
            ))}
          </div>

          {/* View toggle */}
          <div className="ml-auto flex rounded-xl border border-gray-200 overflow-hidden">
            {(['list', 'kanban'] as ViewMode[]).map(v => (
              <button key={v} onClick={() => setView(v)} aria-pressed={view === v}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium transition-colors focus:outline-none ${
                  view === v ? 'bg-gray-900 text-white' : 'bg-white text-gray-500 hover:bg-gray-50'
                }`}>
                {v === 'list' ? (
                  <><svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zM3.75 12h.007v.008H3.75V12zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm-.375 5.25h.007v.008H3.75v-.008zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" /></svg>{isEn ? 'List' : 'Lista'}</>
                ) : (
                  <><svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 4.5v15m6-15v15m-10.875 0h15.75c.621 0 1.125-.504 1.125-1.125V5.625c0-.621-.504-1.125-1.125-1.125H4.125C3.504 4.5 3 5.004 3 5.625v12.75c0 .621.504 1.125 1.125 1.125z" /></svg>Kanban</>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Dashboard metrics */}
      <div className="border-b border-gray-100 bg-white px-6 py-4">
        <DashboardMetrics />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {filtered.length === 0 ? (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center h-full gap-4 p-8 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50">
                <svg className="h-8 w-8 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 13.5h3.86a2.25 2.25 0 012.012 1.244l.256.512a2.25 2.25 0 002.013 1.244h3.218a2.25 2.25 0 002.013-1.244l.256-.512a2.25 2.25 0 012.013-1.244h3.859m-19.5.338V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18v-4.162c0-.224-.034-.447-.1-.661L19.24 5.338a2.25 2.25 0 00-2.15-1.588H6.911a2.25 2.25 0 00-2.15 1.588L2.35 13.177a2.25 2.25 0 00-.1.661z" />
                </svg>
              </div>
              <div>
                <p className="font-semibold text-gray-900">{search ? (isEn ? 'No results' : 'Sin resultados') : (isEn ? 'No projects yet' : 'Sin proyectos todavía')}</p>
                <p className="mt-1 text-sm text-gray-400">
                  {search ? (isEn ? 'Try a different search term.' : 'Probá con otro término.') : (isEn ? 'Create your first project using a template to get started quickly.' : 'Creá tu primer proyecto usando una plantilla para empezar rápido.')}
                </p>
              </div>
              {!search && (
                <button onClick={() => setShowNew(true)}
                  className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors">
                  {isEn ? '+ New project' : '+ Nuevo proyecto'}
                </button>
              )}
            </motion.div>
          ) : view === 'list' ? (
            <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full overflow-hidden pt-4">
              <ProjectList projects={filtered} />
            </motion.div>
          ) : (
            <motion.div key="kanban" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="h-full">
              <KanbanView projects={filtered} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <NewProjectModal open={showNew} onClose={() => setShowNew(false)} />
    </div>
  )
}
