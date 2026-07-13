import { useParams, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { usePermissions } from '@/core/permissions'
import { useProjectsStore } from '@/store/projects.store'
import { InteractiveTimeline } from '@/features/timeline/InteractiveTimeline'
import { AddPhaseModal } from '@/features/timeline/AddPhaseModal'
import { EditPhaseModal } from '@/features/timeline/EditPhaseModal'
import { DeliveriesTab } from '@/features/deliveries/DeliveriesTab'
import { BriefTab } from '@/features/projects/BriefTab'
import { SettingsTab } from '@/features/projects/SettingsTab'
import { ActivityFeed } from '@/features/projects/ActivityFeed'
import { PhaseReorder } from '@/features/projects/PhaseReorder'
import { ProposalGenerator } from '@/features/projects/ProposalGenerator'
import { ContextualHint } from '@/features/onboarding/ContextualHint'
import { Tabs, TabList, Tab, TabPanel } from '@/headless/Tabs/Tabs'
import { Modal } from '@/headless/Modal/Modal'
import { ErrorBoundary } from '@/core/ErrorBoundary'
import { useLocale } from '@/core/i18n/useLocale'
import type { Project, Phase } from '@/types'

export function AgentProjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { canEditTimeline, canAddPhase } = usePermissions()
  const { formatCurrency, formatDate } = useLocale()
  const isEn = localStorage.getItem('canvly-locale') === 'en'

  const { projects, updateProject, deleteProject, updatePhaseDate, addPhase, updatePhase, deletePhase } = useProjectsStore()
  const project = projects.find(p => p.id === id)

  const [deletePhaseId, setDeletePhaseId] = useState<string | null>(null)
  const [editPhase, setEditPhase] = useState<Phase | null>(null)
  const [showAddPhase, setShowAddPhase] = useState(false)

  if (!project) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <p className="text-4xl font-bold text-gray-200">404</p>
          <p className="mt-2 font-semibold text-gray-700">{isEn ? 'Project not found' : 'Proyecto no encontrado'}</p>
          <button onClick={() => navigate('/app/projects')} className="mt-3 text-sm text-indigo-600 hover:underline">
            {isEn ? '← Back to projects' : '← Volver a proyectos'}
          </button>
        </div>
      </div>
    )
  }

  const handlePhaseMoved = (phaseId: string, newStart: string, newEnd: string) => {
    updatePhaseDate(project.id, phaseId, newStart, newEnd)

    // Cascade dependent phases
    const moved = project.phases.find(p => p.id === phaseId)
    if (!moved) return
    const origDuration = new Date(moved.endDate).getTime() - new Date(moved.startDate).getTime()
    const newEnd2 = new Date(newStart)
    newEnd2.setTime(newEnd2.getTime() + origDuration)

    project.phases
      .filter(p => p.dependsOn.includes(phaseId))
      .forEach(dep => {
        const depDuration = new Date(dep.endDate).getTime() - new Date(dep.startDate).getTime()
        const depStart = newEnd2.toISOString().split('T')[0]
        const depEnd = new Date(newEnd2.getTime() + depDuration).toISOString().split('T')[0]
        updatePhaseDate(project.id, dep.id, depStart, depEnd)
      })
  }

  const handlePhaseDelete = (phaseId: string) => setDeletePhaseId(phaseId)

  const confirmDeletePhase = () => {
    if (!deletePhaseId) return
    deletePhase(project.id, deletePhaseId)
    setDeletePhaseId(null)
  }

  const handlePhaseDuplicate = (phaseId: string) => {
    const phase = project.phases.find(p => p.id === phaseId)
    if (!phase) return
    addPhase(project.id, {
      ...phase,
      id: `ph-copy-${Date.now()}`,
      name: `${phase.name} ${isEn ? '(copy)' : '(copia)'}`,
      status: 'pending',
      dependsOn: [],
    })
  }

  const handleProjectUpdate = (updated: Project) => updateProject(updated)

  const handleProjectDelete = () => {
    deleteProject(project.id)
    navigate('/app/projects')
  }

  const handlePhaseReorder = (reordered: Phase[]) => {
    updateProject({ ...project, phases: reordered })
  }

  const phaseBeingDeleted = project.phases.find(p => p.id === deletePhaseId)
  const pendingDeliveries = project.deliveries.filter(d => d.approvalStatus === 'pending').length

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Header */}
      <div className="flex-shrink-0 border-b border-gray-200 bg-white px-4 py-4 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <button onClick={() => navigate('/app/projects')}
              className="mb-1 flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 transition-colors">
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
              {isEn ? 'Projects' : 'Proyectos'}
            </button>
            <h1 className="truncate text-xl font-bold text-gray-900">{project.name}</h1>
            <p className="mt-0.5 truncate text-sm text-gray-500">
              {project.client.name}{project.client.company ? ` · ${project.client.company}` : ''}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0 flex-wrap sm:justify-end">
            <ProposalGenerator project={project} />
            <div className="text-right">
              <p className="text-sm font-bold text-gray-900">{formatCurrency(project.budget, project.currency)}</p>
              <p className="text-xs text-gray-400">
                {formatDate(project.startDate)}{project.endDate ? ` → ${formatDate(project.endDate)}` : ''}
              </p>
            </div>
            {canAddPhase && (
              <ContextualHint id="add-phase-hint" title={isEn ? 'Add a phase' : 'Agregá una fase'} body={isEn ? 'Phases define the stages of your project. Each phase can have deliveries attached to it.' : 'Las fases definen las etapas del proyecto. Cada fase puede tener entregas asociadas.'} position="bottom" delay={2000}>
                <button onClick={() => setShowAddPhase(true)}
                  className="flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                  </svg>
                  {isEn ? 'Add phase' : 'Agregar fase'}
                </button>
              </ContextualHint>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultTab="timeline" className="flex flex-col flex-1 overflow-hidden">
        <TabList className="flex-shrink-0 bg-white px-4 sm:px-6 border-b border-gray-200">
          <Tab id="timeline">Timeline</Tab>
          <Tab id="fases">{isEn ? 'Phases' : 'Fases'}</Tab>
          <Tab id="entregas">
            {isEn ? 'Deliveries' : 'Entregas'}
            {pendingDeliveries > 0 && (
              <span className="ml-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-white">
                {pendingDeliveries}
              </span>
            )}
          </Tab>
          <Tab id="brief">Brief</Tab>
          <Tab id="actividad">{isEn ? 'Activity' : 'Actividad'}</Tab>
          <Tab id="ajustes">{isEn ? 'Settings' : 'Ajustes'}</Tab>
        </TabList>

        <TabPanel id="timeline" className="flex-1 overflow-auto p-4 sm:p-6">
          <ErrorBoundary label="Timeline">
            <ContextualHint id="timeline-drag-hint" title={isEn ? 'Drag phases to reschedule' : 'Arrastrá fases para reprogramar'} body={isEn ? 'Drag any phase block to move it. Ctrl+Scroll or pinch to zoom. Right-click for options. Dependent phases move automatically.' : 'Arrastrá cualquier bloque para moverlo. Ctrl+Scroll o pinch para zoom. Clic derecho para opciones. Las fases dependientes se mueven automáticamente.'} position="bottom" delay={1000}>
              <div>
                <InteractiveTimeline
                  project={project}
                  onPhaseMoved={handlePhaseMoved}
                  onPhaseEdit={phId => setEditPhase(project.phases.find(p => p.id === phId) ?? null)}
                  onPhaseDelete={handlePhaseDelete}
                  onPhaseDuplicate={handlePhaseDuplicate}
                  canEdit={canEditTimeline}
                />
              </div>
            </ContextualHint>
          </ErrorBoundary>
          {project.phases.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-3">
              {project.phases.map(phase => (
                <div key={phase.id} className="flex items-center gap-1.5 text-xs text-gray-600">
                  <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: phase.color }} aria-hidden="true" />
                  {phase.name}
                  {phase.dependsOn.length > 0 && <span className="text-gray-300">→ dep</span>}
                </div>
              ))}
            </div>
          )}
        </TabPanel>

        <TabPanel id="fases" className="flex-1 overflow-auto p-4 sm:p-6">
          <div className="max-w-2xl space-y-4">
            <p className="text-sm text-gray-500">
              {isEn ? 'Drag to reorder phases. Changes are saved instantly.' : 'Arrastrá para reordenar las fases. Los cambios se guardan al instante.'}
            </p>
            <PhaseReorder
              phases={project.phases}
              onReorder={handlePhaseReorder}
              onEdit={(phase: Phase) => setEditPhase(phase)}
              onDelete={handlePhaseDelete}
            />
          </div>
        </TabPanel>

        <TabPanel id="entregas" className="flex-1 overflow-auto p-4 sm:p-6">
          <ErrorBoundary label="Entregas">
            <ContextualHint id="deliveries-hint" title={isEn ? 'Pin feedback on images' : 'Anclá comentarios en imágenes'} body={isEn ? 'Click "Review" on a delivery, then use "Pin comment" mode to click anywhere on the image and leave a positioned comment.' : 'Hacé clic en "Revisar" en una entrega, luego usá el modo "Anclar comentario" para hacer clic en cualquier punto de la imagen y dejar un comentario posicionado.'} position="bottom" delay={500}>
              <div>
                <DeliveriesTab project={project} onProjectUpdate={handleProjectUpdate} canEdit={canEditTimeline} />
              </div>
            </ContextualHint>
          </ErrorBoundary>
        </TabPanel>

        <TabPanel id="brief" className="flex-1 overflow-auto p-4 sm:p-6">
          <BriefTab project={project} onProjectUpdate={handleProjectUpdate} canEdit={canEditTimeline} />
        </TabPanel>

        <TabPanel id="actividad" className="flex-1 overflow-auto p-4 sm:p-6">
          <div className="max-w-2xl">
            <p className="mb-4 text-sm text-gray-500">
              {isEn ? 'All activity in this project, most recent first.' : 'Toda la actividad de este proyecto, la más reciente primero.'}
            </p>
            <ActivityFeed project={project} />
          </div>
        </TabPanel>

        <TabPanel id="ajustes" className="flex-1 overflow-auto p-4 sm:p-6">
          <SettingsTab project={project} onProjectUpdate={handleProjectUpdate} onProjectDelete={handleProjectDelete} />
        </TabPanel>
      </Tabs>

      {/* Modals */}
      <AddPhaseModal open={showAddPhase} onClose={() => setShowAddPhase(false)} projectId={project.id} existingPhases={project.phases} onAdd={phase => addPhase(project.id, phase)} />
      <EditPhaseModal open={editPhase !== null} onClose={() => setEditPhase(null)} phase={editPhase} onSave={updated => updatePhase(project.id, updated)} />
      <Modal open={deletePhaseId !== null} onClose={() => setDeletePhaseId(null)} title={isEn ? 'Delete phase' : 'Eliminar fase'} size="sm">
        <p className="text-sm text-gray-600">
          {isEn ? <>Delete <strong className="text-gray-900">{phaseBeingDeleted?.name}</strong>? This cannot be undone.</> : <>¿Eliminás <strong className="text-gray-900">{phaseBeingDeleted?.name}</strong>? Esta acción no se puede deshacer.</>}
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button onClick={() => setDeletePhaseId(null)} className="rounded-lg px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 focus:outline-none transition-colors">{isEn ? 'Cancel' : 'Cancelar'}</button>
          <button onClick={confirmDeletePhase} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 transition-colors">{isEn ? 'Delete' : 'Eliminar'}</button>
        </div>
      </Modal>
    </div>
  )
}
