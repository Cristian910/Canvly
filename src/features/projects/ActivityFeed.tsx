import { useMemo } from 'react'
import type { Project } from '@/types'

interface ActivityEvent {
  id: string
  icon: string
  text: string
  time: string
  bg: string
}

export function ActivityFeed({ project }: { project: Project }) {
  const isEn = localStorage.getItem('canvly-locale') === 'en'

  const events = useMemo((): ActivityEvent[] => {
    const evts: ActivityEvent[] = []
    project.phases.forEach(ph => {
      if (ph.status === 'completed')
        evts.push({ id: `ph-done-${ph.id}`, icon: '🏁', bg: 'bg-green-100', text: isEn ? `Phase "${ph.name}" completed` : `Fase "${ph.name}" completada`, time: ph.endDate })
      if (ph.status === 'in_progress')
        evts.push({ id: `ph-prog-${ph.id}`, icon: '▶️', bg: 'bg-blue-100', text: isEn ? `Phase "${ph.name}" started` : `Fase "${ph.name}" iniciada`, time: ph.startDate })
    })
    project.deliveries.forEach(d => {
      evts.push({ id: `del-${d.id}`, icon: '📎', bg: 'bg-indigo-100', text: isEn ? `"${d.name}" uploaded (v${d.currentVersion.version})` : `"${d.name}" subida (v${d.currentVersion.version})`, time: d.currentVersion.uploadedAt })
      if (d.approvedAt)
        evts.push({ id: `app-${d.id}`, icon: '✅', bg: 'bg-green-100', text: isEn ? `"${d.name}" approved by ${project.client.name}` : `"${d.name}" aprobada por ${project.client.name}`, time: d.approvedAt })
      d.comments.forEach(c =>
        evts.push({ id: `cmt-${c.id}`, icon: '💬', bg: 'bg-amber-100', text: isEn ? `${c.authorName} commented on "${d.name}"` : `${c.authorName} comentó en "${d.name}"`, time: c.createdAt })
      )
    })
    return evts.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 20)
  }, [project, isEn])

  const formatTime = (iso: string) => {
    const d = new Date(iso)
    const diff = (Date.now() - d.getTime()) / 1000
    if (diff < 60) return isEn ? 'just now' : 'ahora'
    if (diff < 3600) return `${Math.floor(diff / 60)}m`
    if (diff < 86400) return `${Math.floor(diff / 3600)}h`
    return d.toLocaleDateString(isEn ? 'en-US' : 'es-AR', { day: 'numeric', month: 'short' })
  }

  if (events.length === 0)
    return <div className="rounded-xl border border-dashed border-gray-200 p-8 text-center text-sm text-gray-400">{isEn ? 'No activity yet.' : 'Sin actividad todavía.'}</div>

  return (
    <div className="space-y-0.5">
      {events.map(evt => (
        <div key={evt.id} className="flex items-start gap-3 rounded-xl px-3 py-2.5 hover:bg-gray-50 transition-colors">
          <div className={`mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full ${evt.bg} text-sm`}>{evt.icon}</div>
          <p className="flex-1 text-sm text-gray-700 leading-snug">{evt.text}</p>
          <span className="flex-shrink-0 text-xs text-gray-400">{formatTime(evt.time)}</span>
        </div>
      ))}
    </div>
  )
}
