import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useProjectsStore } from '@/store/projects.store'
import { useAuthStore } from '@/store/auth.store'
import { useLocale } from '@/core/i18n/useLocale'
import { DashboardMetrics } from '@/features/projects/DashboardMetrics'
import type { Phase, Project } from '@/types'

interface UpcomingItem { phase: Phase; project: Project }
interface ActivityItem { id: string; icon: string; bg: string; text: string; time: string; url: string }

const STATUS_LABEL_ES: Record<Project['status'], string> = {
  draft: 'Borrador', active: 'Activo', in_review: 'En revisión', completed: 'Completado', archived: 'Archivado',
}
const STATUS_LABEL_EN: Record<Project['status'], string> = {
  draft: 'Draft', active: 'Active', in_review: 'In review', completed: 'Completed', archived: 'Archived',
}
const STATUS_DOT: Record<Project['status'], string> = {
  draft: 'bg-gray-400', active: 'bg-green-500', in_review: 'bg-amber-500', completed: 'bg-indigo-500', archived: 'bg-gray-300',
}

export function DashboardPage() {
  const { projects, invoices } = useProjectsStore()
  const { user } = useAuthStore()
  const { formatCurrency } = useLocale()
  const navigate = useNavigate()
  const isEn = localStorage.getItem('canvly-locale') === 'en'
  const now = useMemo(() => new Date(), [])

  const firstName = user?.name?.split(' ')[0] ?? ''
  const hour = now.getHours()
  const greeting = isEn
    ? (hour < 12 ? 'Good morning' : hour < 19 ? 'Good afternoon' : 'Good evening')
    : (hour < 12 ? 'Buenos días' : hour < 20 ? 'Buenas tardes' : 'Buenas noches')
  const todayLabel = new Intl.DateTimeFormat(isEn ? 'en-US' : 'es-AR', { weekday: 'long', day: 'numeric', month: 'long' }).format(now)

  const STATUS_LABEL = isEn ? STATUS_LABEL_EN : STATUS_LABEL_ES

  // ── Billing breakdown, for the donut chart ──────────────────────────────
  const billing = useMemo(() => {
    const sum = (status: string) => invoices.filter((i) => i.status === status).reduce((s, i) => s + i.amount, 0)
    const paid = sum('paid')
    const pending = sum('sent')
    const overdue = sum('overdue')
    const draft = sum('draft')
    return {
      paid, pending, overdue, draft,
      total: paid + pending + overdue + draft,
      segments: [
        { label: isEn ? 'Collected' : 'Cobrado', value: paid, color: '#16a34a' },
        { label: isEn ? 'Pending' : 'Pendiente', value: pending, color: '#2563eb' },
        { label: isEn ? 'Overdue' : 'Vencido', value: overdue, color: '#dc2626' },
        { label: isEn ? 'Draft' : 'Borrador', value: draft, color: '#d1d5db' },
      ],
    }
  }, [invoices, isEn])

  // ── Per-project phase-completion progress ───────────────────────────────
  const projectProgress = useMemo(() => {
    return projects.map((p) => {
      const completed = p.phases.filter((ph) => ph.status === 'completed').length
      const pct = p.phases.length ? Math.round((completed / p.phases.length) * 100) : 0
      return { project: p, pct, completed, total: p.phases.length }
    })
  }, [projects])

  // ── Upcoming deadlines across all projects, next 14 days ────────────────
  const upcoming = useMemo((): UpcomingItem[] => {
    const soon = new Date(now)
    soon.setDate(soon.getDate() + 14)
    const items: UpcomingItem[] = []
    projects.forEach((project) => {
      project.phases.forEach((phase) => {
        if (phase.status === 'completed') return
        const end = new Date(phase.endDate + 'T12:00:00')
        if (end >= now && end <= soon) items.push({ phase, project })
      })
    })
    return items.sort((a, b) => new Date(a.phase.endDate).getTime() - new Date(b.phase.endDate).getTime()).slice(0, 6)
  }, [projects, now])

  // ── Recent activity aggregated across all projects ──────────────────────
  const activity = useMemo((): ActivityItem[] => {
    const items: ActivityItem[] = []
    projects.forEach((project) => {
      project.phases.forEach((ph) => {
        if (ph.status === 'completed') {
          items.push({
            id: `ph-${ph.id}`, icon: '🏁', bg: 'bg-green-100',
            text: isEn ? `"${ph.name}" completed in ${project.name}` : `"${ph.name}" completada en ${project.name}`,
            time: ph.endDate, url: `/app/projects/${project.id}`,
          })
        }
      })
      project.deliveries.forEach((d) => {
        items.push({
          id: `del-${d.id}`, icon: '📎', bg: 'bg-indigo-100',
          text: isEn ? `"${d.name}" uploaded to ${project.name}` : `"${d.name}" subida a ${project.name}`,
          time: d.currentVersion.uploadedAt, url: `/app/projects/${project.id}`,
        })
        if (d.approvedAt) {
          items.push({
            id: `apr-${d.id}`, icon: '✅', bg: 'bg-green-100',
            text: isEn ? `${project.client.name} approved "${d.name}"` : `${project.client.name} aprobó "${d.name}"`,
            time: d.approvedAt, url: `/app/projects/${project.id}`,
          })
        }
        d.comments.forEach((c) => {
          items.push({
            id: `cmt-${c.id}`, icon: '💬', bg: 'bg-amber-100',
            text: isEn ? `${c.authorName} commented on "${d.name}"` : `${c.authorName} comentó en "${d.name}"`,
            time: c.createdAt, url: `/app/projects/${project.id}`,
          })
        })
      })
    })
    return items.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 8)
  }, [projects, isEn])

  const formatRelative = (iso: string) => {
    const d = new Date(iso)
    const diffMs = now.getTime() - d.getTime()
    const diffH = diffMs / 3_600_000
    if (diffH < 1) return isEn ? 'just now' : 'recién'
    if (diffH < 24) return isEn ? `${Math.floor(diffH)}h ago` : `hace ${Math.floor(diffH)}h`
    const diffD = Math.floor(diffH / 24)
    if (diffD < 7) return isEn ? `${diffD}d ago` : `hace ${diffD}d`
    return new Intl.DateTimeFormat(isEn ? 'en-US' : 'es-AR', { day: 'numeric', month: 'short' }).format(d)
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Header */}
      <div className="flex-shrink-0 border-b border-gray-200 bg-white px-4 py-4 sm:px-6">
        <h1 className="text-xl font-bold text-gray-900">{greeting}{firstName ? `, ${firstName}` : ''} 👋</h1>
        <p className="text-sm text-gray-500 capitalize">{todayLabel}</p>
      </div>

      <div className="flex-1 overflow-auto p-4 sm:p-6 space-y-5 sm:space-y-6">
        <DashboardMetrics />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-6">
          {/* Left / main column */}
          <div className="space-y-4 sm:space-y-6 lg:col-span-2">
            {/* Billing donut */}
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl border border-gray-100 bg-white p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-semibold text-gray-900">{isEn ? 'Billing overview' : 'Resumen de facturación'}</h2>
                <button onClick={() => navigate('/app/billing')} className="text-xs font-medium text-indigo-600 hover:underline focus:outline-none">
                  {isEn ? 'View billing →' : 'Ver facturación →'}
                </button>
              </div>
              <div className="flex flex-col items-center gap-5 sm:flex-row sm:gap-8">
                <BillingDonut segments={billing.segments} />
                <div className="grid w-full grid-cols-2 gap-3 sm:flex-1">
                  {billing.segments.map((s) => (
                    <div key={s.label} className="flex items-start gap-2">
                      <span className="mt-1.5 h-2.5 w-2.5 flex-shrink-0 rounded-full" style={{ backgroundColor: s.color }} />
                      <div className="min-w-0">
                        <p className="truncate text-xs text-gray-500">{s.label}</p>
                        <p className="truncate text-sm font-bold text-gray-900">{formatCurrency(s.value, 'USD')}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Project progress */}
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="rounded-2xl border border-gray-100 bg-white p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-semibold text-gray-900">{isEn ? 'Project progress' : 'Progreso de proyectos'}</h2>
                <button onClick={() => navigate('/app/projects')} className="text-xs font-medium text-indigo-600 hover:underline focus:outline-none">
                  {isEn ? 'View all →' : 'Ver todos →'}
                </button>
              </div>
              {projectProgress.length === 0 ? (
                <p className="py-6 text-center text-sm text-gray-400">{isEn ? 'No projects yet.' : 'Todavía no hay proyectos.'}</p>
              ) : (
                <div className="space-y-4">
                  {projectProgress.map(({ project, pct, completed, total }) => (
                    <button key={project.id} onClick={() => navigate(`/app/projects/${project.id}`)} className="block w-full text-left focus:outline-none group">
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <span className={`h-2 w-2 flex-shrink-0 rounded-full ${STATUS_DOT[project.status]}`} />
                          <span className="truncate text-sm font-medium text-gray-800 group-hover:text-indigo-600 transition-colors">{project.name}</span>
                        </div>
                        <span className="flex-shrink-0 text-xs text-gray-400">{completed}/{total} · {STATUS_LABEL[project.status]}</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
                        <motion.div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
                          initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.6, ease: 'easeOut' }}
                        />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          </div>

          {/* Right column */}
          <div className="space-y-4 sm:space-y-6">
            {/* Upcoming deadlines */}
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="rounded-2xl border border-gray-100 bg-white p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-semibold text-gray-900">{isEn ? 'Upcoming deadlines' : 'Próximos vencimientos'}</h2>
                <button onClick={() => navigate('/app/calendar')} className="text-xs font-medium text-indigo-600 hover:underline focus:outline-none">
                  {isEn ? 'Calendar →' : 'Calendario →'}
                </button>
              </div>
              {upcoming.length === 0 ? (
                <p className="py-4 text-center text-sm text-gray-400">{isEn ? 'Nothing due in the next 2 weeks.' : 'Nada vence en las próximas 2 semanas.'}</p>
              ) : (
                <div className="space-y-2">
                  {upcoming.map(({ phase, project }) => {
                    const daysLeft = Math.ceil((new Date(phase.endDate + 'T12:00:00').getTime() - now.getTime()) / 86_400_000)
                    const isUrgent = daysLeft <= 3
                    return (
                      <button key={phase.id} onClick={() => navigate(`/app/projects/${project.id}`)}
                        className="flex w-full items-center gap-2 rounded-xl border border-gray-100 bg-gray-50 p-2.5 text-left hover:border-indigo-200 hover:bg-indigo-50/30 transition-colors focus:outline-none">
                        <span className="h-2 w-2 flex-shrink-0 rounded-full" style={{ backgroundColor: phase.color }} />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-gray-900">{phase.name}</p>
                          <p className="truncate text-[11px] text-gray-500">{project.name}</p>
                        </div>
                        <span className={`flex-shrink-0 text-xs font-semibold ${isUrgent ? 'text-red-600' : 'text-gray-500'}`}>
                          {daysLeft <= 0 ? (isEn ? 'Today' : 'Hoy') : `${daysLeft}d`}
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}
            </motion.div>

            {/* Recent activity */}
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="rounded-2xl border border-gray-100 bg-white p-4 sm:p-5">
              <h2 className="mb-3 font-semibold text-gray-900">{isEn ? 'Recent activity' : 'Actividad reciente'}</h2>
              {activity.length === 0 ? (
                <p className="py-4 text-center text-sm text-gray-400">{isEn ? 'No activity yet.' : 'Sin actividad todavía.'}</p>
              ) : (
                <div className="space-y-0.5">
                  {activity.map((evt) => (
                    <button key={evt.id} onClick={() => navigate(evt.url)} className="flex w-full items-start gap-2.5 rounded-xl px-2 py-2 text-left hover:bg-gray-50 transition-colors focus:outline-none">
                      <span className={`mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full ${evt.bg} text-xs`}>{evt.icon}</span>
                      <p className="flex-1 text-xs leading-snug text-gray-700">{evt.text}</p>
                      <span className="flex-shrink-0 text-[11px] text-gray-400">{formatRelative(evt.time)}</span>
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  )
}

function BillingDonut({ segments }: { segments: { label: string; value: number; color: string }[] }) {
  const total = segments.reduce((s, x) => s + x.value, 0)
  const r = 52
  const cx = 60
  const cy = 60
  const strokeWidth = 16
  const circumference = 2 * Math.PI * r
  let cumulative = 0

  return (
    <svg viewBox="0 0 120 120" className="h-28 w-28 flex-shrink-0 sm:h-32 sm:w-32" role="img" aria-label="Billing breakdown">
      <g transform={`rotate(-90 ${cx} ${cy})`}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#f3f4f6" strokeWidth={strokeWidth} />
        {total > 0 && segments.filter((s) => s.value > 0).map((s) => {
          const pct = s.value / total
          const dash = pct * circumference
          const offset = -cumulative * circumference
          cumulative += pct
          return (
            <circle key={s.label} cx={cx} cy={cy} r={r} fill="none" stroke={s.color} strokeWidth={strokeWidth}
              strokeDasharray={`${dash} ${circumference - dash}`} strokeDashoffset={offset} />
          )
        })}
      </g>
      <text x={cx} y={cy - 4} textAnchor="middle" className="fill-gray-900 text-[13px] font-bold" style={{ fontSize: '13px', fontWeight: 700 }}>
        {total > 0 ? `$${Math.round(total / 1000)}k` : '—'}
      </text>
      <text x={cx} y={cy + 12} textAnchor="middle" className="fill-gray-400" style={{ fontSize: '8px' }}>
        {total > 0 ? 'total' : 'sin datos'}
      </text>
    </svg>
  )
}
