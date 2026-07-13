import { useState } from 'react'
import { motion } from 'framer-motion'
import { Modal } from '@/headless/Modal/Modal'
import { FeedbackCanvas } from './FeedbackCanvas'
import { useProjectsStore } from '@/store/projects.store'
import { useAuthStore } from '@/store/auth.store'
import type { Delivery, DeliveryComment, Project } from '@/types'

interface DeliveriesTabProps {
  project: Project
  onProjectUpdate: (updated: Project) => void
  canEdit: boolean
}

const APPROVAL_COLORS: Record<string, { bg: string; text: string; label: string }> = {
  pending:           { bg: 'bg-amber-50',  text: 'text-amber-700',  label: 'Pendiente' },
  approved:          { bg: 'bg-green-50',  text: 'text-green-700',  label: 'Aprobada' },
  rejected:          { bg: 'bg-red-50',    text: 'text-red-700',    label: 'Rechazada' },
  revision_requested:{ bg: 'bg-orange-50', text: 'text-orange-700', label: 'Revisión solicitada' },
}

export function DeliveriesTab({ project, onProjectUpdate, canEdit }: DeliveriesTabProps) {
  const { updateDelivery, addDelivery, addNotification } = useProjectsStore()
  const user = useAuthStore((s) => s.user)

  const [selected, setSelected] = useState<Delivery | null>(null)
  const [showAddDelivery, setShowAddDelivery] = useState(false)
  const [newDeliveryName, setNewDeliveryName] = useState('')
  const [newDeliveryPhase, setNewDeliveryPhase] = useState(project.phases[0]?.id ?? '')
  const [activeVersionIdx, setActiveVersionIdx] = useState(0)

  const deliveries = project.deliveries
  const isEn = localStorage.getItem('canvly-locale') === 'en'

  // Sync selected with latest store data
  const liveSelected = selected
    ? project.deliveries.find((d) => d.id === selected.id) ?? selected
    : null

  const handleAddComment = (content: string, position: { x: number; y: number } | null) => {
    if (!liveSelected || !user) return
    const comment: DeliveryComment = {
      id: `dc-${Date.now()}`,
      deliveryId: liveSelected.id,
      versionId: liveSelected.currentVersion.id,
      authorId: user.id,
      authorName: user.name,
      authorRole: user.role,
      content,
      position,
      createdAt: new Date().toISOString(),
      resolvedAt: null,
      resolvedBy: null,
      replies: [],
    }
    const updated = { ...liveSelected, comments: [...liveSelected.comments, comment] }
    updateDelivery(project.id, updated)
    onProjectUpdate({ ...project, deliveries: project.deliveries.map((d) => (d.id === updated.id ? updated : d)) })
    setSelected(updated)

    addNotification({
      id: `n-${Date.now()}`,
      type: 'comment_added',
      title: isEn ? 'New comment' : 'Nuevo comentario',
      body: `${user.name} ${isEn ? 'commented on' : 'comentó en'} "${liveSelected.name}"`,
      projectId: project.id,
      projectName: project.name,
      read: false,
      createdAt: new Date().toISOString(),
      actionUrl: `/app/projects/${project.id}`,
    })
  }

  const handleResolve = (commentId: string) => {
    if (!liveSelected) return
    const updated = {
      ...liveSelected,
      comments: liveSelected.comments.map((c) =>
        c.id === commentId ? { ...c, resolvedAt: new Date().toISOString(), resolvedBy: user?.id ?? '' } : c
      ),
    }
    updateDelivery(project.id, updated)
    onProjectUpdate({ ...project, deliveries: project.deliveries.map((d) => (d.id === updated.id ? updated : d)) })
    setSelected(updated)
  }

  const handleAddReply = (commentId: string, content: string) => {
    if (!liveSelected || !user || !content.trim()) return
    const reply = {
      id: `cr-${Date.now()}`,
      commentId,
      authorId: user.id,
      authorName: user.name,
      authorRole: user.role,
      content: content.trim(),
      createdAt: new Date().toISOString(),
    }
    const updated = {
      ...liveSelected,
      comments: liveSelected.comments.map((c) =>
        c.id === commentId ? { ...c, replies: [...c.replies, reply] } : c
      ),
    }
    updateDelivery(project.id, updated)
    onProjectUpdate({ ...project, deliveries: project.deliveries.map((d) => (d.id === updated.id ? updated : d)) })
    setSelected(updated)

    const parentComment = liveSelected.comments.find((c) => c.id === commentId)
    if (parentComment && parentComment.authorId !== user.id) {
      addNotification({
        id: `n-${Date.now()}`,
        type: 'comment_added',
        title: isEn ? 'New reply' : 'Nueva respuesta',
        body: `${user.name} ${isEn ? 'replied on' : 'respondió en'} "${liveSelected.name}"`,
        projectId: project.id,
        projectName: project.name,
        read: false,
        createdAt: new Date().toISOString(),
        actionUrl: `/app/projects/${project.id}`,
      })
    }
  }

  const handleAddDelivery = () => {
    if (!newDeliveryName.trim() || !newDeliveryPhase) return
    const deliveryId = `d-${Date.now()}`
    const versionId = `dv-${Date.now()}`
    const newDelivery: Delivery = {
      id: deliveryId, projectId: project.id, phaseId: newDeliveryPhase,
      name: newDeliveryName.trim(), status: 'draft', approvalStatus: 'pending',
      currentVersion: {
        id: versionId, deliveryId: deliveryId, version: 1,
        fileUrl: `https://picsum.photos/seed/${deliveryId}/800/600`,
        fileType: 'image',
        thumbnailUrl: `https://picsum.photos/seed/${deliveryId}/320/240`,
        uploadedAt: new Date().toISOString(),
        uploadedBy: user?.id ?? 'agent1',
        fileName: 'entrega-v1.png',
        fileSizeBytes: 1_240_000,
      },
      versions: [], comments: [], dueDate: null, approvedAt: null, approvedBy: null, signature: null,
    }
    addDelivery(project.id, newDelivery)
    onProjectUpdate({ ...project, deliveries: [...project.deliveries, newDelivery] })
    setNewDeliveryName('')
    setShowAddDelivery(false)
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      {canEdit && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">
            {deliveries.length} {isEn ? 'deliveries' : 'entrega'}{deliveries.length !== 1 ? (isEn ? '' : 's') : ''}
          </p>
          <button onClick={() => setShowAddDelivery(true)}
            className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            {isEn ? 'New delivery' : 'Nueva entrega'}
          </button>
        </div>
      )}

      {deliveries.length === 0 && (
        <div className="rounded-2xl border border-dashed border-gray-200 p-10 text-center">
          <svg className="mx-auto h-10 w-10 text-gray-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
          </svg>
          <p className="text-sm text-gray-400">{isEn ? 'No deliveries yet. Create the first one.' : 'Sin entregas todavía. Creá la primera con el botón de arriba.'}</p>
        </div>
      )}

      <div className="space-y-3">
        {deliveries.map((delivery, i) => {
          const phase = project.phases.find((p) => p.id === delivery.phaseId)
          const approval = APPROVAL_COLORS[delivery.approvalStatus]
          const openComments = delivery.comments.filter((c) => !c.resolvedAt)

          return (
            <motion.div key={delivery.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }} className="overflow-hidden rounded-2xl border border-gray-200 bg-white hover:border-gray-300 transition-colors">
              <div className="flex items-start gap-4 p-4">
                <div className="flex-shrink-0 overflow-hidden rounded-xl border border-gray-100 w-20 h-14 bg-gray-50">
                  <img src={delivery.currentVersion.thumbnailUrl ?? delivery.currentVersion.fileUrl} alt={delivery.name}
                    className="h-full w-full object-cover" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium text-gray-900 truncate">{delivery.name}</p>
                      <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-1.5">
                        {phase && <><span className="h-1.5 w-1.5 rounded-full inline-block" style={{ backgroundColor: phase.color }} />{phase.name} · </>}
                        v{delivery.currentVersion.version} · {(delivery.currentVersion.fileSizeBytes / 1_000_000).toFixed(1)} MB
                      </p>
                    </div>
                    <span className={`flex-shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${approval.bg} ${approval.text}`}>
                      {isEn ? (delivery.approvalStatus === 'pending' ? 'Pending' : delivery.approvalStatus === 'approved' ? 'Approved' : delivery.approvalStatus === 'rejected' ? 'Rejected' : 'Revision') : approval.label}
                    </span>
                  </div>

                  {openComments.length > 0 && (
                    <p className="mt-1.5 text-xs text-amber-600 font-medium">
                      💬 {openComments.length} {isEn ? 'open comment' : 'comentario'}{openComments.length > 1 ? 's' : ''} {isEn ? '' : 'abierto'}{openComments.length > 1 ? 's' : ''}
                    </p>
                  )}
                  {delivery.signature && (
                    <p className="mt-1 text-xs text-green-600">
                      ✅ {isEn ? 'Signed approval' : 'Aprobación firmada'} · {new Date(delivery.signature.approvedAt).toLocaleDateString(isEn ? 'en-US' : 'es-AR')}
                    </p>
                  )}
                </div>

                <button onClick={() => { setSelected(delivery); setActiveVersionIdx(delivery.versions.length) }}
                  className="flex-shrink-0 rounded-xl px-3 py-1.5 text-sm text-indigo-600 font-medium hover:bg-indigo-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors">
                  {isEn ? 'Review' : 'Revisar'}
                </button>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Delivery review modal */}
      <Modal open={liveSelected !== null} onClose={() => setSelected(null)} title={liveSelected?.name ?? ''} size="lg">
        {liveSelected && (
          <div className="space-y-5">
            {/* Version selector */}
            {liveSelected.versions.length > 1 && (
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">
                  {isEn ? 'Versions' : 'Versiones'}
                </p>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {[...liveSelected.versions, liveSelected.currentVersion].filter((v, i, arr) =>
                    arr.findIndex((x) => x.id === v.id) === i
                  ).map((v, vi) => (
                    <button key={v.id} onClick={() => setActiveVersionIdx(vi)}
                      className={`flex-shrink-0 overflow-hidden rounded-lg border-2 transition-colors ${vi === activeVersionIdx ? 'border-indigo-500' : 'border-gray-200 hover:border-gray-300'}`}>
                      <img src={v.thumbnailUrl ?? v.fileUrl} alt={`v${v.version}`} className="h-12 w-16 object-cover" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Status + signature */}
            <div className="flex items-center gap-3">
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${APPROVAL_COLORS[liveSelected.approvalStatus].bg} ${APPROVAL_COLORS[liveSelected.approvalStatus].text}`}>
                {isEn ? (liveSelected.approvalStatus === 'pending' ? 'Pending approval' : liveSelected.approvalStatus === 'approved' ? 'Approved' : 'Revision requested') : APPROVAL_COLORS[liveSelected.approvalStatus].label}
              </span>
              {liveSelected.signature && (
                <div className="flex items-center gap-1.5 text-xs text-green-600">
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {isEn ? 'Digitally signed by' : 'Firma digital de'} {liveSelected.signature.approverName}
                </div>
              )}
            </div>

            {/* FeedbackCanvas — the main differentiator */}
            <FeedbackCanvas
              version={liveSelected.currentVersion}
              comments={liveSelected.comments}
              canAddComment={true}
              currentUserId={user?.id ?? ''}
              currentUserName={user?.name ?? ''}
              currentUserRole={user?.role ?? 'agent'}
              onAddComment={(content, position) => handleAddComment(content, position)}
              onResolve={canEdit ? handleResolve : undefined}
              onReply={handleAddReply}
            />
          </div>
        )}
      </Modal>

      {/* Add delivery modal */}
      <Modal open={showAddDelivery} onClose={() => setShowAddDelivery(false)} title={isEn ? 'New delivery' : 'Nueva entrega'} size="sm">
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              {isEn ? 'Name' : 'Nombre'} <span className="text-red-500">*</span>
            </label>
            <input type="text" value={newDeliveryName} onChange={(e) => setNewDeliveryName(e.target.value)} autoFocus
              placeholder={isEn ? 'Logo proposal, Homepage mockup...' : 'Propuesta de logotipo, Mockup home...'}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">{isEn ? 'Phase' : 'Fase'}</label>
            <select value={newDeliveryPhase} onChange={(e) => setNewDeliveryPhase(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500">
              {project.phases.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button onClick={() => setShowAddDelivery(false)} className="rounded-lg px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 focus:outline-none transition-colors">
              {isEn ? 'Cancel' : 'Cancelar'}
            </button>
            <button onClick={handleAddDelivery} disabled={!newDeliveryName.trim()}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors">
              {isEn ? 'Create' : 'Crear entrega'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
