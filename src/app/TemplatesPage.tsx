import { useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { Modal } from '@/headless/Modal/Modal'
import { useProjectsStore } from '@/store/projects.store'
import type { ProjectTemplate } from '@/types'

interface TemplatesPageProps {
  onUseTemplate?: (template: ProjectTemplate) => void
}

export function TemplatesPage({ onUseTemplate }: TemplatesPageProps): ReactNode {
  const { templates, addTemplate, deleteTemplate } = useProjectsStore()
  const [showCreate, setShowCreate] = useState(false)
  const [newName, setNewName] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [selected, setSelected] = useState<ProjectTemplate | null>(null)
  const isEn = localStorage.getItem('canvly-locale') === 'en'

  const PHASE_COLORS = ['#6366f1', '#8b5cf6', '#0ea5e9', '#f43f5e', '#22c55e', '#f97316', '#eab308']
  const BUILT_IN_IDS = ['tmpl-branding', 'tmpl-web', 'tmpl-social', 'tmpl-editorial']

  const handleCreate = () => {
    if (!newName.trim()) return
    addTemplate({
      id: `tmpl-${Date.now()}`,
      name: newName.trim(),
      description: newDesc.trim(),
      createdAt: new Date().toISOString(),
      phases: [
        { name: isEn ? 'Phase 1' : 'Fase 1', order: 0, dependsOn: [], color: PHASE_COLORS[0], description: null },
        { name: isEn ? 'Phase 2' : 'Fase 2', order: 1, dependsOn: [], color: PHASE_COLORS[1], description: null },
      ],
    })
    setNewName('')
    setNewDesc('')
    setShowCreate(false)
  }

  return (
    <div className="flex-1 overflow-auto p-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {templates.map((tmpl, i) => (
          <motion.div
            key={tmpl.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="rounded-xl border border-gray-200 bg-white p-5 hover:border-indigo-200 hover:shadow-md transition-all"
          >
            {/* Phase color strip */}
            <div className="mb-3 flex gap-1">
              {tmpl.phases.map((p, pi) => (
                <div key={pi} className="h-1.5 flex-1 rounded-full" style={{ backgroundColor: p.color }} />
              ))}
            </div>

            <h3 className="font-semibold text-gray-900">{tmpl.name}</h3>
            {tmpl.description && <p className="mt-0.5 text-xs text-gray-500">{tmpl.description}</p>}
            <p className="mt-3 text-xs text-gray-400">
              {tmpl.phases.length} {isEn ? 'phases' : 'fases'}
            </p>

            <div className="mt-2 space-y-1">
              {tmpl.phases.slice(0, 4).map((p, pi) => (
                <div key={pi} className="flex items-center gap-1.5">
                  <div className="h-2 w-2 rounded-full flex-shrink-0" style={{ backgroundColor: p.color }} />
                  <span className="text-xs text-gray-600 truncate">{p.name}</span>
                </div>
              ))}
              {tmpl.phases.length > 4 && (
                <p className="text-xs text-gray-400 pl-3.5">+{tmpl.phases.length - 4} {isEn ? 'more' : 'más'}</p>
              )}
            </div>

            <div className="mt-4 flex gap-2">
              {onUseTemplate ? (
                <button
                  onClick={() => onUseTemplate(tmpl)}
                  className="flex-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors"
                >
                  {isEn ? 'Use template' : 'Usar plantilla'}
                </button>
              ) : (
                <button
                  onClick={() => setSelected(tmpl)}
                  className="flex-1 rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none transition-colors"
                >
                  {isEn ? 'View' : 'Ver'}
                </button>
              )}
              {!BUILT_IN_IDS.includes(tmpl.id) && (
                <button
                  onClick={() => deleteTemplate(tmpl.id)}
                  className="rounded-lg px-2.5 py-1.5 text-sm text-red-500 hover:bg-red-50 focus:outline-none transition-colors"
                  aria-label={isEn ? 'Delete template' : 'Eliminar plantilla'}
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              )}
            </div>
          </motion.div>
        ))}

        {/* Add new */}
        <button
          onClick={() => setShowCreate(true)}
          className="rounded-xl border-2 border-dashed border-gray-200 p-5 text-center hover:border-indigo-300 hover:bg-indigo-50/30 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <div className="flex flex-col items-center gap-2 text-gray-400">
            <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            <p className="text-sm font-medium">{isEn ? 'New template' : 'Nueva plantilla'}</p>
          </div>
        </button>
      </div>

      {/* Template detail modal */}
      <Modal open={selected !== null} onClose={() => setSelected(null)} title={selected?.name ?? ''} size="md">
        {selected && (
          <div className="space-y-4">
            {selected.description && <p className="text-sm text-gray-600">{selected.description}</p>}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
                {isEn ? 'Phases' : 'Fases'} ({selected.phases.length})
              </p>
              <div className="space-y-2">
                {selected.phases.map((p, i) => (
                  <div key={i} className="flex items-center gap-3 rounded-lg border border-gray-100 bg-gray-50 px-3 py-2">
                    <div className="h-3 w-3 flex-shrink-0 rounded-sm" style={{ backgroundColor: p.color }} />
                    <span className="text-sm font-medium text-gray-800">{p.name}</span>
                    {p.description && <span className="text-xs text-gray-400 truncate">{p.description}</span>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Create modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title={isEn ? 'New template' : 'Nueva plantilla'} size="sm">
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">{isEn ? 'Name' : 'Nombre'} *</label>
            <input
              type="text" value={newName} onChange={(e) => setNewName(e.target.value)} autoFocus
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              placeholder={isEn ? 'Brand identity, Website...' : 'Identidad de marca, Sitio web...'}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">{isEn ? 'Description' : 'Descripción'}</label>
            <input
              type="text" value={newDesc} onChange={(e) => setNewDesc(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>
          <p className="text-xs text-gray-400">
            {isEn ? 'Add and customize phases after creating.' : 'Podés agregar fases después de crear la plantilla.'}
          </p>
          <div className="flex justify-end gap-2">
            <button onClick={() => setShowCreate(false)} className="rounded-lg px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 focus:outline-none transition-colors">
              {isEn ? 'Cancel' : 'Cancelar'}
            </button>
            <button onClick={handleCreate} disabled={!newName.trim()}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors">
              {isEn ? 'Create' : 'Crear'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export function TemplatesFullPage(): ReactNode {
  const isEn = localStorage.getItem('canvly-locale') === 'en'
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-gray-200 bg-white px-6 py-4">
        <h1 className="text-xl font-bold text-gray-900">{isEn ? 'Templates' : 'Plantillas'}</h1>
        <p className="text-sm text-gray-500">
          {isEn ? 'Reuse your workflow across projects' : 'Reutilizá tu flujo de trabajo en nuevos proyectos'}
        </p>
      </div>
      <TemplatesPage />
    </div>
  )
}
