import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useProjectsStore } from '@/store/projects.store'
import { useLocale } from '@/core/i18n/useLocale'
import type { Phase, Project } from '@/types'

interface CalendarEvent {
  phase: Phase
  project: Project
  startDate: Date
  endDate: Date
  color: string
}

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate()
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay()
}

function startOfWeek(d: Date) {
  const copy = new Date(d)
  copy.setDate(copy.getDate() - copy.getDay())
  copy.setHours(0, 0, 0, 0)
  return copy
}

function addDays(d: Date, n: number) {
  const copy = new Date(d)
  copy.setDate(copy.getDate() + n)
  return copy
}

function toKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const MONTHS_ES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const MONTHS_SHORT_ES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
const MONTHS_SHORT_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAYS_ES = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
const DAYS_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const DAYS_FULL_ES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
const DAYS_FULL_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export function CalendarPage() {
  const { projects } = useProjectsStore()
  const { formatDate } = useLocale()
  const navigate = useNavigate()
  const now = new Date()

  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth())
  const [weekAnchor, setWeekAnchor] = useState(() => startOfWeek(now))
  const [view, setView] = useState<'month' | 'week'>('month')
  const [isEn] = useState(() => localStorage.getItem('canvly-locale') === 'en')

  const MONTHS = isEn ? MONTHS_EN : MONTHS_ES
  const MONTHS_SHORT = isEn ? MONTHS_SHORT_EN : MONTHS_SHORT_ES
  const DAYS = isEn ? DAYS_EN : DAYS_ES
  const DAYS_FULL = isEn ? DAYS_FULL_EN : DAYS_FULL_ES

  // Build events from all project phases
  const events = useMemo((): CalendarEvent[] => {
    const evts: CalendarEvent[] = []
    projects.forEach((project) => {
      project.phases.forEach((phase) => {
        evts.push({
          phase,
          project,
          startDate: new Date(phase.startDate + 'T12:00:00'),
          endDate: new Date(phase.endDate + 'T12:00:00'),
          color: phase.color,
        })
      })
    })
    return evts
  }, [projects])

  const goToday = () => {
    setYear(now.getFullYear())
    setMonth(now.getMonth())
    setWeekAnchor(startOfWeek(now))
  }

  const goPrev = () => {
    if (view === 'week') { setWeekAnchor((d) => addDays(d, -7)); return }
    if (month === 0) { setMonth(11); setYear((y) => y - 1) }
    else setMonth((m) => m - 1)
  }

  const goNext = () => {
    if (view === 'week') { setWeekAnchor((d) => addDays(d, 7)); return }
    if (month === 11) { setMonth(0); setYear((y) => y + 1) }
    else setMonth((m) => m + 1)
  }

  const daysInMonth = getDaysInMonth(year, month)
  const firstDay = getFirstDayOfMonth(year, month) // 0=Sun
  const today = now.toISOString().split('T')[0]

  // Get events overlapping a specific calendar day
  const getEventsForDate = (date: Date): CalendarEvent[] => {
    return events.filter((e) => {
      return date >= new Date(e.startDate.getFullYear(), e.startDate.getMonth(), e.startDate.getDate())
        && date <= new Date(e.endDate.getFullYear(), e.endDate.getMonth(), e.endDate.getDate())
    })
  }

  // Upcoming deadlines (phases ending in next 30 days)
  const upcoming = useMemo(() => {
    const soon = new Date(now)
    soon.setDate(soon.getDate() + 30)
    return events
      .filter((e) => e.endDate >= now && e.endDate <= soon)
      .sort((a, b) => a.endDate.getTime() - b.endDate.getTime())
      .slice(0, 8)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [events])

  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]
  while (cells.length % 7 !== 0) cells.push(null)

  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekAnchor, i)),
    [weekAnchor]
  )

  // Header title text, adapted to the active view
  const headerTitle = view === 'month'
    ? `${MONTHS[month]} ${year}`
    : (() => {
        const start = weekDays[0]
        const end = weekDays[6]
        if (start.getMonth() === end.getMonth()) {
          return `${start.getDate()} – ${end.getDate()} ${MONTHS_SHORT[start.getMonth()]} ${start.getFullYear()}`
        }
        return `${start.getDate()} ${MONTHS_SHORT[start.getMonth()]} – ${end.getDate()} ${MONTHS_SHORT[end.getMonth()]} ${end.getFullYear()}`
      })()

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex-shrink-0 border-b border-gray-200 bg-white px-4 py-3 sm:px-6 sm:py-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-gray-900">{isEn ? 'Calendar' : 'Calendario'}</h1>
            <p className="truncate text-sm text-gray-500">
              {events.length} {isEn ? 'phases across' : 'fases en'} {projects.length} {isEn ? 'projects' : 'proyectos'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* View toggle */}
            <div className="flex rounded-lg border border-gray-200 overflow-hidden">
              {(['month', 'week'] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={`px-2.5 py-1.5 text-xs font-medium transition-colors focus:outline-none sm:px-3 sm:text-sm ${
                    view === v ? 'bg-gray-900 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {v === 'month' ? (isEn ? 'Month' : 'Mes') : (isEn ? 'Week' : 'Semana')}
                </button>
              ))}
            </div>

            {/* Navigation */}
            <div className="flex items-center gap-1">
              <button onClick={goPrev} aria-label={isEn ? 'Previous' : 'Anterior'} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 focus:outline-none transition-colors">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                </svg>
              </button>
              <button
                onClick={goToday}
                className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50 focus:outline-none transition-colors sm:px-3 sm:text-sm"
              >
                {isEn ? 'Today' : 'Hoy'}
              </button>
              <button onClick={goNext} aria-label={isEn ? 'Next' : 'Siguiente'} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 focus:outline-none transition-colors">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                </svg>
              </button>
            </div>

            <h2 className="whitespace-nowrap text-center text-sm font-semibold text-gray-900 sm:text-base">
              {headerTitle}
            </h2>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col overflow-hidden lg:flex-row">
        {/* Calendar grid / week agenda */}
        <div className="flex-1 overflow-auto p-3 sm:p-6">
          {view === 'month' ? (
            <>
              {/* Day headers */}
              <div className="mb-2 grid grid-cols-7 gap-0.5 sm:gap-1">
                {DAYS.map((d) => (
                  <div key={d} className="py-1 text-center text-[10px] font-semibold uppercase tracking-wider text-gray-400 sm:text-xs">
                    {d}
                  </div>
                ))}
              </div>

              {/* Calendar cells */}
              <div className="grid grid-cols-7 gap-0.5 sm:gap-1">
                {cells.map((day, idx) => {
                  if (!day) {
                    return <div key={`empty-${idx}`} className="h-14 rounded-lg bg-gray-50/50 sm:h-20 sm:rounded-xl lg:h-28" />
                  }

                  const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
                  const isToday = dateStr === today
                  const dayEvents = getEventsForDate(new Date(year, month, day))

                  return (
                    <motion.div
                      key={day}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: (idx % 7) * 0.02 }}
                      className={`h-14 overflow-hidden rounded-lg border p-1 transition-colors sm:h-20 sm:rounded-xl sm:p-1.5 lg:h-28 ${
                        isToday
                          ? 'border-indigo-300 bg-indigo-50/60'
                          : 'border-gray-100 bg-white hover:border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      {/* Day number */}
                      <div className={`mb-0.5 flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-semibold sm:mb-1 sm:h-6 sm:w-6 sm:text-xs ${
                        isToday ? 'bg-indigo-600 text-white' : 'text-gray-700'
                      }`}>
                        {day}
                      </div>

                      {/* Events — full detail from sm up, a simple dot on phones to avoid clipped/cramped text */}
                      <div className="hidden space-y-0.5 overflow-hidden sm:block">
                        {dayEvents.slice(0, 3).map((evt) => (
                          <button
                            key={`${evt.phase.id}-${day}`}
                            onClick={() => navigate(`/app/projects/${evt.project.id}`)}
                            className="block w-full truncate rounded px-1 py-0.5 text-left text-[10px] font-medium text-white transition-opacity hover:opacity-80 focus:outline-none"
                            style={{ backgroundColor: evt.color }}
                            title={`${evt.phase.name} — ${evt.project.name}`}
                          >
                            {evt.phase.name}
                          </button>
                        ))}
                        {dayEvents.length > 3 && (
                          <p className="pl-1 text-[10px] text-gray-400">+{dayEvents.length - 3} más</p>
                        )}
                      </div>
                      {/* Compact dots for phone widths */}
                      {dayEvents.length > 0 && (
                        <div className="flex flex-wrap gap-0.5 sm:hidden">
                          {dayEvents.slice(0, 4).map((evt) => (
                            <span key={`${evt.phase.id}-dot-${day}`} className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: evt.color }} />
                          ))}
                        </div>
                      )}
                    </motion.div>
                  )
                })}
              </div>
            </>
          ) : (
            /* Week agenda view — stacks as a vertical list on phones, becomes a 7-up row on large screens */
            <div className="grid grid-cols-1 gap-2 lg:grid-cols-7 lg:gap-2">
              {weekDays.map((date) => {
                const dateKey = toKey(date)
                const isToday = dateKey === today
                const dayEvents = getEventsForDate(date)
                return (
                  <div
                    key={dateKey}
                    className={`rounded-xl border p-3 lg:min-h-[16rem] ${
                      isToday ? 'border-indigo-300 bg-indigo-50/40' : 'border-gray-100 bg-white'
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-between lg:flex-col lg:items-start lg:gap-1">
                      <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">{DAYS_FULL[date.getDay()]}</p>
                      <span className={`flex h-6 w-6 items-center justify-center rounded-full text-sm font-bold ${isToday ? 'bg-indigo-600 text-white' : 'text-gray-800'}`}>
                        {date.getDate()}
                      </span>
                    </div>
                    {dayEvents.length === 0 ? (
                      <p className="text-xs text-gray-300">{isEn ? 'No events' : 'Sin eventos'}</p>
                    ) : (
                      <div className="space-y-1">
                        {dayEvents.map((evt) => (
                          <button
                            key={evt.phase.id + dateKey}
                            onClick={() => navigate(`/app/projects/${evt.project.id}`)}
                            className="block w-full truncate rounded-lg px-2 py-1 text-left text-xs font-medium text-white transition-opacity hover:opacity-80 focus:outline-none"
                            style={{ backgroundColor: evt.color }}
                            title={`${evt.phase.name} — ${evt.project.name}`}
                          >
                            {evt.phase.name}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Sidebar — upcoming deadlines. Full-width below the calendar on mobile/tablet, a fixed column at lg+ */}
        <div className="w-full flex-shrink-0 border-t border-gray-200 bg-white p-4 lg:w-64 lg:border-l lg:border-t-0 lg:overflow-auto">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            {isEn ? 'Upcoming deadlines' : 'Próximos vencimientos'}
          </h3>
          <div className="space-y-2">
            {upcoming.length === 0 ? (
              <p className="text-sm text-gray-400">{isEn ? 'No upcoming deadlines' : 'Sin vencimientos próximos'}</p>
            ) : (
              upcoming.map((evt) => {
                const daysLeft = Math.ceil((evt.endDate.getTime() - now.getTime()) / 86400000)
                const isUrgent = daysLeft <= 3
                const isDueSoon = daysLeft <= 7
                return (
                  <button
                    key={evt.phase.id}
                    onClick={() => navigate(`/app/projects/${evt.project.id}`)}
                    className="w-full rounded-xl border border-gray-100 bg-gray-50 p-3 text-left hover:border-indigo-200 hover:bg-indigo-50/30 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  >
                    <div className="flex items-start gap-2">
                      <div className="mt-1 h-2.5 w-2.5 flex-shrink-0 rounded-full" style={{ backgroundColor: evt.color }} />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-gray-900">{evt.phase.name}</p>
                        <p className="truncate text-xs text-gray-500">{evt.project.name}</p>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-xs text-gray-400">{formatDate(evt.phase.endDate)}</span>
                      <span className={`text-xs font-semibold ${isUrgent ? 'text-red-600' : isDueSoon ? 'text-amber-600' : 'text-gray-500'}`}>
                        {daysLeft === 0 ? (isEn ? 'Today' : 'Hoy') : daysLeft === 1 ? (isEn ? 'Tomorrow' : 'Mañana') : `${daysLeft}d`}
                      </span>
                    </div>
                  </button>
                )
              })
            )}
          </div>

          {/* Project legend */}
          <h3 className="mb-3 mt-6 text-xs font-semibold uppercase tracking-wider text-gray-400">
            {isEn ? 'Projects' : 'Proyectos'}
          </h3>
          <div className="space-y-1.5">
            {projects.map((p) => (
              <button
                key={p.id}
                onClick={() => navigate(`/app/projects/${p.id}`)}
                className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-gray-50 focus:outline-none transition-colors"
              >
                <div
                  className="h-3 w-3 flex-shrink-0 rounded-sm"
                  style={{ backgroundColor: p.phases[0]?.color ?? '#6366f1' }}
                />
                <span className="truncate text-xs text-gray-700">{p.name}</span>
                <span className="ml-auto text-xs text-gray-400">{p.phases.length}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
