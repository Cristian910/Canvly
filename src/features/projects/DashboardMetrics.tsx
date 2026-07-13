import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useProjectsStore } from '@/store/projects.store'
import { useLocale } from '@/core/i18n/useLocale'

export function DashboardMetrics() {
  const { projects, invoices, notifications } = useProjectsStore()
  const { formatCurrency } = useLocale()
  const navigate = useNavigate()
  const isEn = localStorage.getItem('canvly-locale') === 'en'

  const m = useMemo(() => {
    const active = projects.filter(p => p.status === 'active' || p.status === 'in_review').length
    const pendingApprovals = projects.flatMap(p => p.deliveries.filter(d => d.approvalStatus === 'pending')).length
    const overdueAmount = invoices.filter(i => i.status === 'overdue').reduce((s, i) => s + i.amount, 0)
    const openComments = projects.flatMap(p => p.deliveries.flatMap(d => d.comments.filter(c => !c.resolvedAt))).length
    const unread = notifications.filter(n => !n.read).length
    const dueThisWeek = projects.flatMap(p => p.phases).filter(ph => {
      const diff = (new Date(ph.endDate).getTime() - Date.now()) / 86400000
      return diff >= 0 && diff <= 7 && ph.status !== 'completed'
    }).length
    return { active, pendingApprovals, overdueAmount, openComments, unread, dueThisWeek }
  }, [projects, invoices, notifications])

  const cards = [
    { label: isEn ? 'Active projects' : 'Proyectos activos', value: String(m.active), icon: '📁', color: 'text-indigo-700', bg: 'bg-indigo-50', url: '/app/projects', alert: false },
    { label: isEn ? 'Pending approvals' : 'Aprobaciones pendientes', value: String(m.pendingApprovals), icon: '⏳', color: 'text-amber-700', bg: 'bg-amber-50', url: '/app/projects', alert: m.pendingApprovals > 0 },
    { label: isEn ? 'Due this week' : 'Vencen esta semana', value: String(m.dueThisWeek), icon: '🗓', color: m.dueThisWeek > 0 ? 'text-orange-700' : 'text-gray-500', bg: m.dueThisWeek > 0 ? 'bg-orange-50' : 'bg-gray-50', url: '/app/calendar', alert: m.dueThisWeek > 2 },
    { label: isEn ? 'Overdue invoices' : 'Facturas vencidas', value: m.overdueAmount > 0 ? formatCurrency(m.overdueAmount, 'USD') : '—', icon: '💳', color: m.overdueAmount > 0 ? 'text-red-700' : 'text-green-700', bg: m.overdueAmount > 0 ? 'bg-red-50' : 'bg-green-50', url: '/app/billing', alert: m.overdueAmount > 0 },
    { label: isEn ? 'Open comments' : 'Comentarios abiertos', value: String(m.openComments), icon: '💬', color: 'text-purple-700', bg: 'bg-purple-50', url: '/app/projects', alert: false },
    { label: isEn ? 'Unread notifications' : 'Sin leer', value: String(m.unread), icon: '🔔', color: 'text-sky-700', bg: 'bg-sky-50', url: '#', alert: false },
  ]

  return (
    <div className="grid grid-cols-3 gap-2.5 lg:grid-cols-6">
      {cards.map((c, i) => (
        <motion.button key={c.label} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
          onClick={() => c.url !== '#' && navigate(c.url)}
          className={`relative rounded-2xl border border-gray-100 ${c.bg} p-3 text-left transition-all hover:shadow-sm hover:scale-[1.01] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500`}>
          {c.alert && (
            <span className="absolute right-2 top-2 flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
            </span>
          )}
          <div className="text-xl mb-1">{c.icon}</div>
          <p className={`text-xl font-bold leading-none ${c.color}`}>{c.value}</p>
          <p className="mt-1 text-[10px] font-medium text-gray-500 leading-tight">{c.label}</p>
        </motion.button>
      ))}
    </div>
  )
}
