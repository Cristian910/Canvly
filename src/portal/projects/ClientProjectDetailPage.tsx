import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { usePermissions } from '@/core/permissions'
import { useProjectsStore } from '@/store/projects.store'
import { useLocale } from '@/core/i18n/useLocale'

import { InteractiveTimeline } from '@/features/timeline/InteractiveTimeline'
import { Tabs, TabList, Tab, TabPanel } from '@/headless/Tabs/Tabs'
import type { PhaseStatus } from '@/types'

const STATUS_LABELS: Record<PhaseStatus, { es: string; en: string; color: string; dot: string }> = {
  pending:     { es: 'Pendiente',    en: 'Pending',     color: 'text-gray-500',  dot: 'bg-gray-300' },
  in_progress: { es: 'En progreso',  en: 'In progress', color: 'text-blue-600',  dot: 'bg-blue-400' },
  blocked:     { es: 'Bloqueada',    en: 'Blocked',     color: 'text-red-500',   dot: 'bg-red-400'  },
  completed:   { es: 'Completada',   en: 'Completed',   color: 'text-green-600', dot: 'bg-green-500'},
}

export function ClientProjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { canApproveDelivery, canLeaveComment } = usePermissions()
  const { formatDate } = useLocale()
  const { projects, updateDelivery } = useProjectsStore()
  const isEn = localStorage.getItem('canvly-locale') === 'en'

  const project = projects.find(p => p.id === id)
  const [approvedPhases, setApprovedPhases] = useState<Set<string>>(new Set())
  const [comment, setComment] = useState('')
  const [submittedComment, setSubmittedComment] = useState(false)

  if (!project) {
    return (
      <div className="py-12 text-center">
        <p className="text-gray-500">{isEn ? 'Project not found.' : 'Proyecto no encontrado.'}</p>
        <button onClick={() => navigate('/portal/projects')} className="mt-2 text-sm text-indigo-600 hover:underline">
          {isEn ? '← Back' : '← Volver'}
        </button>
      </div>
    )
  }

  const completedPhases = project.phases.filter(p => p.status === 'completed').length
  const progress = project.phases.length > 0 ? Math.round((completedPhases / project.phases.length) * 100) : 0
  const pendingDeliveries = project.deliveries.filter(d => d.approvalStatus === 'pending')

  const handleApproveDelivery = (deliveryId: string) => {
    const delivery = project.deliveries.find(d => d.id === deliveryId)
    if (!delivery) return
    updateDelivery(project.id, {
      ...delivery,
      approvalStatus: 'approved',
      approvedAt: new Date().toISOString(),
      approvedBy: 'c1',
      signature: {
        approvedAt: new Date().toISOString(),
        approvedBy: 'c1',
        approverName: project.client.name,
        approverRole: 'client',
        ipAddress: '0.0.0.0',
        userAgent: navigator.userAgent,
      },
    })
  }

  const handleSubmitComment = () => {
    if (!comment.trim()) return
    setSubmittedComment(true)
    setComment('')
    setTimeout(() => setSubmittedComment(false), 3000)
  }

  return (
    <div className="space-y-6">
      {/* Back */}
      <button onClick={() => navigate('/portal/projects')}
        className="flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-600 transition-colors">
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        {isEn ? 'Back to projects' : 'Volver a proyectos'}
      </button>

      {/* Project header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
        {project.description && <p className="mt-1.5 text-gray-500 leading-relaxed">{project.description}</p>}
      </div>

      {/* Progress card */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-gray-900">{isEn ? 'Overall progress' : 'Progreso general'}</h2>
          <span className="text-3xl font-extrabold text-indigo-600">{progress}%</span>
        </div>
        <div className="h-3 w-full rounded-full bg-gray-100" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <motion.div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
            initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 0.8, ease: 'easeOut' }} />
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-gray-400">
          <span>{completedPhases}/{project.phases.length} {isEn ? 'phases complete' : 'fases completadas'}</span>
          {project.endDate && <span>{isEn ? 'Estimated delivery:' : 'Entrega estimada:'} {formatDate(project.endDate)}</span>}
        </div>
      </div>

      <Tabs defaultTab="overview">
        <TabList>
          <Tab id="overview">{isEn ? 'Overview' : 'Resumen'}</Tab>
          <Tab id="timeline">Timeline</Tab>
          <Tab id="deliveries">
            {isEn ? 'Deliveries' : 'Entregas'}
            {pendingDeliveries.length > 0 && (
              <span className="ml-1.5 inline-flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[10px] font-bold text-white">
                {pendingDeliveries.length}
              </span>
            )}
          </Tab>
          <Tab id="feedback">{isEn ? 'Leave feedback' : 'Dejar feedback'}</Tab>
        </TabList>

        {/* Overview — phases list */}
        <TabPanel id="overview" className="pt-4 space-y-2">
          {project.phases.map((phase, i) => {
            const info = STATUS_LABELS[phase.status]
            const isApproved = approvedPhases.has(phase.id)
            const canApprove = canApproveDelivery && phase.status === 'completed' && !isApproved
            return (
              <motion.div key={phase.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                className="flex items-center gap-4 rounded-2xl border border-gray-100 bg-white p-4">
                <div className="h-10 w-1.5 flex-shrink-0 rounded-full" style={{ backgroundColor: phase.color }} />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900">{phase.name}</p>
                  <p className="text-sm text-gray-400">{formatDate(phase.startDate)} → {formatDate(phase.endDate)}</p>
                  {phase.description && <p className="mt-0.5 text-xs text-gray-400">{phase.description}</p>}
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <div className="flex items-center gap-1.5">
                    <span className={`h-2 w-2 rounded-full ${info.dot}`} />
                    <span className={`text-sm font-medium ${info.color}`}>{isEn ? info.en : info.es}</span>
                  </div>
                  <AnimatePresence mode="wait">
                    {isApproved ? (
                      <motion.span key="approved" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                        className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                        ✓ {isEn ? 'Approved' : 'Aprobado'}
                      </motion.span>
                    ) : canApprove ? (
                      <motion.button key="approve" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                        onClick={() => setApprovedPhases(prev => new Set([...prev, phase.id]))}
                        className="rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors">
                        {isEn ? 'Approve' : 'Aprobar'}
                      </motion.button>
                    ) : null}
                  </AnimatePresence>
                </div>
              </motion.div>
            )
          })}
        </TabPanel>

        {/* Read-only timeline */}
        <TabPanel id="timeline" className="pt-4">
          <div className="mb-3 rounded-xl border border-blue-100 bg-blue-50 px-4 py-2.5">
            <p className="text-sm text-blue-700 font-medium">
              👁 {isEn ? 'Read-only view — the agency manages the timeline.' : 'Vista de solo lectura — la agencia gestiona el timeline.'}
            </p>
          </div>
          <InteractiveTimeline
            project={project}
            onPhaseMoved={() => {}}
            onPhaseEdit={() => {}}
            onPhaseDelete={() => {}}
            onPhaseDuplicate={() => {}}
            canEdit={false}
          />
        </TabPanel>

        {/* Deliveries for approval */}
        <TabPanel id="deliveries" className="pt-4 space-y-3">
          {project.deliveries.length === 0 && (
            <p className="text-center py-8 text-sm text-gray-400">{isEn ? 'No deliveries yet.' : 'Sin entregas todavía.'}</p>
          )}
          {project.deliveries.map((delivery, i) => {
            const phase = project.phases.find(p => p.id === delivery.phaseId)
            const isPending = delivery.approvalStatus === 'pending'
            const isApproved = delivery.approvalStatus === 'approved'
            return (
              <motion.div key={delivery.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
                <div className="flex items-start gap-4 p-4">
                  <div className="h-16 w-20 flex-shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-gray-50">
                    <img src={delivery.currentVersion.thumbnailUrl ?? delivery.currentVersion.fileUrl} alt={delivery.name} className="h-full w-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-gray-900">{delivery.name}</p>
                        {phase && (
                          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-gray-400">
                            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: phase.color }} />
                            {phase.name}
                          </p>
                        )}
                      </div>
                      <span className={`flex-shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${isApproved ? 'bg-green-50 text-green-700' : isPending ? 'bg-amber-50 text-amber-700' : 'bg-gray-100 text-gray-500'}`}>
                        {isApproved ? (isEn ? 'Approved ✓' : 'Aprobada ✓') : isPending ? (isEn ? 'Awaiting your review' : 'Esperando tu revisión') : (isEn ? 'In review' : 'En revisión')}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-gray-400">v{delivery.currentVersion.version} · {(delivery.currentVersion.fileSizeBytes / 1_000_000).toFixed(1)} MB</p>

                    {/* Open comments count */}
                    {delivery.comments.filter(c => !c.resolvedAt).length > 0 && (
                      <p className="mt-1 text-xs text-amber-600">
                        💬 {delivery.comments.filter(c => !c.resolvedAt).length} {isEn ? 'open comments' : 'comentarios abiertos'}
                      </p>
                    )}
                  </div>
                </div>

                {/* Preview */}
                <div className="border-t border-gray-50 px-4 pb-4">
                  <img src={delivery.currentVersion.fileUrl} alt={delivery.name} className="mt-3 w-full rounded-xl border border-gray-100 object-contain max-h-56 bg-gray-50" />

                  {/* Approval actions */}
                  {canApproveDelivery && isPending && (
                    <div className="mt-3 flex gap-2">
                      <button onClick={() => handleApproveDelivery(delivery.id)}
                        className="flex-1 rounded-xl bg-green-600 py-2 text-sm font-semibold text-white hover:bg-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500 transition-colors">
                        ✓ {isEn ? 'Approve delivery' : 'Aprobar entrega'}
                      </button>
                      <button className="flex-1 rounded-xl border border-gray-200 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 focus:outline-none transition-colors">
                        {isEn ? 'Request revision' : 'Solicitar revisión'}
                      </button>
                    </div>
                  )}

                  {isApproved && delivery.signature && (
                    <div className="mt-3 flex items-center gap-2 rounded-xl bg-green-50 px-3 py-2">
                      <svg className="h-4 w-4 text-green-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <p className="text-xs text-green-700 font-medium">
                        {isEn ? 'Digitally signed by' : 'Firma digital de'} {delivery.signature.approverName} · {new Date(delivery.signature.approvedAt).toLocaleDateString(isEn ? 'en-US' : 'es-AR')}
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            )
          })}
        </TabPanel>

        {/* General feedback */}
        <TabPanel id="feedback" className="pt-4">
          {canLeaveComment ? (
            <div className="max-w-2xl space-y-4">
              <div className="rounded-2xl border border-gray-200 bg-white p-5">
                <h3 className="mb-1 font-semibold text-gray-900">{isEn ? 'General feedback' : 'Comentario general'}</h3>
                <p className="mb-4 text-sm text-gray-500">
                  {isEn ? 'Leave a general comment about the project for the agency team.' : 'Dejá un comentario general sobre el proyecto para el equipo de la agencia.'}
                </p>
                <textarea value={comment} onChange={e => setComment(e.target.value)} rows={4}
                  placeholder={isEn ? 'Your feedback...' : 'Tu feedback...'}
                  className="w-full resize-none rounded-xl border border-gray-200 p-3 text-sm placeholder:text-gray-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-colors"
                />
                <div className="mt-3 flex items-center justify-between">
                  <AnimatePresence>
                    {submittedComment && (
                      <motion.p initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                        className="text-sm font-semibold text-green-600">✓ {isEn ? 'Comment sent!' : '¡Comentario enviado!'}</motion.p>
                    )}
                  </AnimatePresence>
                  <button onClick={handleSubmitComment} disabled={!comment.trim()}
                    className="ml-auto rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors">
                    {isEn ? 'Send' : 'Enviar'}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-400">{isEn ? 'You don\'t have permission to leave comments.' : 'No tenés permisos para dejar comentarios.'}</p>
          )}
        </TabPanel>
      </Tabs>
    </div>
  )
}
