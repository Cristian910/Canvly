import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { createPortal } from 'react-dom'
import { useProjectsStore } from '@/store/projects.store'

interface SearchResult {
  id: string
  type: 'project' | 'client' | 'phase' | 'delivery' | 'page'
  title: string
  subtitle?: string
  icon: string
  url: string
  color?: string
}

const STATIC_PAGES: SearchResult[] = [
  { id: 'pg-dash',  type: 'page', title: 'Panel / Dashboard',            subtitle: 'Resumen general',            icon: '📊', url: '/app/dashboard'    },
  { id: 'pg-proj',  type: 'page', title: 'Proyectos / Projects',       subtitle: 'Lista de proyectos',         icon: '📁', url: '/app/projects'     },
  { id: 'pg-cal',   type: 'page', title: 'Calendario / Calendar',       subtitle: 'Vista mensual de fases',     icon: '📅', url: '/app/calendar'     },
  { id: 'pg-cli',   type: 'page', title: 'Clientes / Clients',          subtitle: 'Gestionar clientes',         icon: '👥', url: '/app/clients'      },
  { id: 'pg-bill',  type: 'page', title: 'Facturación / Billing',       subtitle: 'Facturas y cobros',          icon: '💳', url: '/app/billing'      },
  { id: 'pg-tmpl',  type: 'page', title: 'Plantillas / Templates',      subtitle: 'Flujos reutilizables',       icon: '📋', url: '/app/templates'    },
  { id: 'pg-int',   type: 'page', title: 'Integraciones / Integrations',subtitle: 'Slack, Figma, Zapier',      icon: '🔗', url: '/app/integrations' },
]

export function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const { projects, clients } = useProjectsStore()
  const isEn = localStorage.getItem('canvly-locale') === 'en'

  const allResults: SearchResult[] = [
    ...STATIC_PAGES,
    ...projects.map(p => ({ id: `proj-${p.id}`, type: 'project' as const, title: p.name, subtitle: p.client.name, icon: '📁', url: `/app/projects/${p.id}`, color: p.phases[0]?.color })),
    ...clients.map(c => ({ id: `cli-${c.id}`, type: 'client' as const, title: c.name, subtitle: c.company ?? c.email, icon: '👤', url: '/app/clients' })),
    ...projects.flatMap(p => p.phases.map(ph => ({ id: `ph-${ph.id}`, type: 'phase' as const, title: ph.name, subtitle: p.name, icon: '🗓', url: `/app/projects/${p.id}`, color: ph.color }))),
    ...projects.flatMap(p => p.deliveries.map(d => ({ id: `del-${d.id}`, type: 'delivery' as const, title: d.name, subtitle: p.name, icon: '📎', url: `/app/projects/${p.id}` }))),
  ]

  const filtered = query.trim()
    ? allResults.filter(r => r.title.toLowerCase().includes(query.toLowerCase()) || (r.subtitle ?? '').toLowerCase().includes(query.toLowerCase())).slice(0, 10)
    : STATIC_PAGES

  // Keyboard shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setOpen(v => !v) }
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [])

  useEffect(() => {
    if (open) { setQuery(''); setActiveIndex(0); setTimeout(() => inputRef.current?.focus(), 50) }
  }, [open])

  useEffect(() => { setActiveIndex(0) }, [query])

  const handleSelect = useCallback((r: SearchResult) => { navigate(r.url); setOpen(false) }, [navigate])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIndex(i => Math.min(i + 1, filtered.length - 1)) }
    if (e.key === 'ArrowUp')   { e.preventDefault(); setActiveIndex(i => Math.max(i - 1, 0)) }
    if (e.key === 'Enter' && filtered[activeIndex]) handleSelect(filtered[activeIndex])
    if (e.key === 'Escape') setOpen(false)
  }

  const TYPE_LABELS: Record<string, string> = {
    page: isEn ? 'Pages' : 'Páginas',
    project: isEn ? 'Projects' : 'Proyectos',
    client: isEn ? 'Clients' : 'Clientes',
    phase: isEn ? 'Phases' : 'Fases',
    delivery: isEn ? 'Deliveries' : 'Entregas',
  }

  const grouped = filtered.reduce<Record<string, SearchResult[]>>((acc, r) => {
    if (!acc[r.type]) acc[r.type] = []
    acc[r.type].push(r)
    return acc
  }, {})

  return (
    <>
      <button onClick={() => setOpen(true)}
        className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs text-gray-400 hover:border-gray-300 hover:bg-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        aria-label={isEn ? 'Global search (Cmd+K)' : 'Búsqueda global (Cmd+K)'}>
        <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
        </svg>
        <span className="hidden sm:inline">{isEn ? 'Search...' : 'Buscar...'}</span>
        <kbd className="hidden sm:inline-flex h-4 items-center rounded border border-gray-200 bg-white px-1 text-[10px] font-mono text-gray-400">⌘K</kbd>
      </button>

      {createPortal(
        <AnimatePresence>
          {open && (
            <>
              <motion.div key="bd" className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}
                onClick={() => setOpen(false)} />
              <motion.div key="pal"
                className="fixed left-1/2 top-[15dvh] z-50 w-full max-w-xl -translate-x-1/2 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl"
                initial={{ opacity: 0, scale: 0.95, y: -10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: -6 }}
                transition={{ type: 'spring', stiffness: 420, damping: 30 }}>

                <div className="flex items-center gap-3 border-b border-gray-100 px-4 py-3">
                  <svg className="h-4 w-4 flex-shrink-0 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                  </svg>
                  <input ref={inputRef} type="text" value={query} onChange={e => setQuery(e.target.value)} onKeyDown={handleKeyDown}
                    placeholder={isEn ? 'Search projects, clients, phases...' : 'Buscar proyectos, clientes, fases...'}
                    className="flex-1 bg-transparent text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none" autoComplete="off" />
                  <kbd className="rounded border border-gray-200 px-1.5 py-0.5 text-[10px] font-mono text-gray-400">ESC</kbd>
                </div>

                <div className="max-h-[55dvh] overflow-y-auto py-2">
                  {filtered.length === 0 ? (
                    <p className="px-4 py-8 text-center text-sm text-gray-400">
                      {isEn ? `No results for "${query}"` : `Sin resultados para "${query}"`}
                    </p>
                  ) : (
                    Object.entries(grouped).map(([type, items]) => (
                      <div key={type}>
                        <p className="px-4 pb-1 pt-3 text-[10px] font-semibold uppercase tracking-widest text-gray-400">{TYPE_LABELS[type]}</p>
                        {items.map(result => {
                          const fi = filtered.indexOf(result)
                          const isActive = fi === activeIndex
                          return (
                            <button key={result.id} onClick={() => handleSelect(result)} onMouseEnter={() => setActiveIndex(fi)}
                              className={`flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors ${isActive ? 'bg-indigo-50' : 'hover:bg-gray-50'}`}>
                              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-gray-100 text-sm">
                                {result.color ? <div className="h-3 w-3 rounded-sm" style={{ backgroundColor: result.color }} /> : result.icon}
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className={`truncate text-sm font-medium ${isActive ? 'text-indigo-700' : 'text-gray-900'}`}>{result.title}</p>
                                {result.subtitle && <p className="truncate text-xs text-gray-400">{result.subtitle}</p>}
                              </div>
                              {isActive && <span className="text-xs text-gray-300 flex-shrink-0">↵</span>}
                            </button>
                          )
                        })}
                      </div>
                    ))
                  )}
                </div>

                <div className="flex items-center gap-4 border-t border-gray-100 px-4 py-2">
                  {[['↑↓', isEn ? 'navigate' : 'navegar'], ['↵', isEn ? 'open' : 'abrir'], ['ESC', isEn ? 'close' : 'cerrar']].map(([k, l]) => (
                    <div key={k} className="flex items-center gap-1">
                      <kbd className="rounded border border-gray-200 px-1 py-0.5 text-[10px] font-mono text-gray-400">{k}</kbd>
                      <span className="text-[10px] text-gray-400">{l}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  )
}
