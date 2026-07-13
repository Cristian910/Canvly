import { useState } from 'react'
import { motion } from 'framer-motion'
import { Modal } from '@/headless/Modal/Modal'
import { useProjectsStore } from '@/store/projects.store'
import { useLocale } from '@/core/i18n/useLocale'
import { useTranslation } from 'react-i18next'
import type { Client } from '@/types'

export function ClientsPage() {
  const { formatCurrency, formatDate } = useLocale()
  const { t } = useTranslation('common')
  const isEn = t('save') === 'Save'
  const { clients, projects, addClient } = useProjectsStore()

  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<Client | null>(null)
  const [showAdd, setShowAdd] = useState(false)

  const filtered = search
    ? clients.filter(
        (c) =>
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          (c.company ?? '').toLowerCase().includes(search.toLowerCase()) ||
          c.email.toLowerCase().includes(search.toLowerCase())
      )
    : clients

  const getStats = (clientId: string) => {
    const cp = projects.filter((p) => p.client.id === clientId)
    return {
      projectCount: cp.length,
      totalBudget: cp.reduce((s, p) => s + p.budget, 0),
      activeCount: cp.filter((p) => p.status === 'active' || p.status === 'in_review').length,
      clientProjects: cp,
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-gray-200 bg-white px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">{isEn ? 'Clients' : 'Clientes'}</h1>
            <p className="text-sm text-gray-500">{clients.length} {isEn ? 'clients' : 'clientes'}</p>
          </div>
          <button
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            {isEn ? 'New client' : 'Nuevo cliente'}
          </button>
        </div>

        <div className="relative mt-4 max-w-sm">
          <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <input
            type="search"
            placeholder={isEn ? 'Search by name, company or email...' : 'Buscar por nombre, empresa o email...'}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm placeholder:text-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <svg className="h-10 w-10 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
            </svg>
            <p className="text-sm font-medium">{isEn ? 'No results' : 'Sin resultados'}</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((client, i) => {
              const initials = client.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
              const stats = getStats(client.id)
              return (
                <motion.div
                  key={client.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="rounded-xl border border-gray-200 bg-white p-5 hover:border-indigo-200 hover:shadow-md transition-all cursor-pointer"
                  onClick={() => setSelected(client)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => { if (e.key === 'Enter') setSelected(client) }}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
                      {initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-gray-900 truncate">{client.name}</p>
                      {client.company && <p className="text-xs text-gray-500 truncate">{client.company}</p>}
                      <p className="text-xs text-gray-400 truncate">{client.email}</p>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-gray-100 pt-4">
                    <div>
                      <p className="text-xs text-gray-400">{isEn ? 'Projects' : 'Proyectos'}</p>
                      <p className="text-lg font-bold text-gray-900">{stats.projectCount}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400">{isEn ? 'Billed' : 'Facturado'}</p>
                      <p className="text-sm font-semibold text-gray-900">{formatCurrency(stats.totalBudget, 'USD')}</p>
                    </div>
                  </div>

                  {stats.activeCount > 0 && (
                    <div className="mt-3">
                      <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                        {stats.activeCount} {isEn ? 'active' : 'activo'}{stats.activeCount > 1 ? 's' : ''}
                      </span>
                    </div>
                  )}
                </motion.div>
              )
            })}
          </div>
        )}
      </div>

      {/* Client detail modal */}
      <Modal open={selected !== null} onClose={() => setSelected(null)} title={selected?.name ?? ''} size="md">
        {selected && (() => {
          const stats = getStats(selected.id)
          const initials = selected.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
          return (
            <div className="space-y-5">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full bg-indigo-100 text-lg font-semibold text-indigo-700">{initials}</div>
                <div>
                  <p className="font-semibold text-gray-900">{selected.name}</p>
                  {selected.company && <p className="text-sm text-gray-500">{selected.company}</p>}
                  <a href={`mailto:${selected.email}`} className="text-sm text-indigo-600 hover:underline">{selected.email}</a>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: isEn ? 'Projects' : 'Proyectos', value: String(stats.projectCount) },
                  { label: isEn ? 'Billed' : 'Facturado', value: formatCurrency(stats.totalBudget, 'USD') },
                  { label: isEn ? 'Client since' : 'Cliente desde', value: formatDate(selected.createdAt) },
                ].map((s) => (
                  <div key={s.label} className="rounded-xl border border-gray-200 bg-gray-50 p-3 text-center">
                    <p className="text-xs text-gray-400">{s.label}</p>
                    <p className="mt-0.5 text-sm font-bold text-gray-900">{s.value}</p>
                  </div>
                ))}
              </div>
              {stats.clientProjects.length > 0 && (
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-400">{isEn ? 'Projects' : 'Proyectos'}</p>
                  <div className="space-y-2">
                    {stats.clientProjects.map((p) => (
                      <div key={p.id} className="flex items-center justify-between rounded-lg border border-gray-100 bg-gray-50 px-3 py-2.5">
                        <p className="text-sm font-medium text-gray-800">{p.name}</p>
                        <span className={`text-xs font-medium ${p.status === 'active' ? 'text-blue-600' : p.status === 'completed' ? 'text-green-600' : 'text-gray-400'}`}>
                          {p.status === 'active' ? (isEn ? 'Active' : 'Activo') : p.status === 'completed' ? (isEn ? 'Completed' : 'Completado') : p.status === 'in_review' ? (isEn ? 'In review' : 'En revisión') : (isEn ? 'Draft' : 'Borrador')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )
        })()}
      </Modal>

      <AddClientModal open={showAdd} onClose={() => setShowAdd(false)} onAdd={addClient} isEn={isEn} />
    </div>
  )
}

function AddClientModal({ open, onClose, onAdd, isEn }: { open: boolean; onClose: () => void; onAdd: (c: Client) => void; isEn: boolean }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [company, setCompany] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saved, setSaved] = useState(false)

  const validate = () => {
    const errs: Record<string, string> = {}
    if (!name.trim()) errs.name = isEn ? 'Name is required' : 'El nombre es obligatorio'
    if (!email.trim()) errs.email = isEn ? 'Email is required' : 'El email es obligatorio'
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = isEn ? 'Invalid email' : 'Email inválido'
    return errs
  }

  const handleSubmit = () => {
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }

    const newClient: Client = {
      id: `client-${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      company: company.trim() || null,
      avatarUrl: null,
      locale: 'es-AR',
      currency: 'USD',
      createdAt: new Date().toISOString(),
    }
    onAdd(newClient)
    setSaved(true)
    setTimeout(() => { setSaved(false); onClose(); setName(''); setEmail(''); setCompany('') }, 1500)
  }

  if (saved) {
    return (
      <Modal open={open} onClose={onClose} title={isEn ? 'New client' : 'Nuevo cliente'} size="sm">
        <div className="flex flex-col items-center py-6 gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
            <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
            </svg>
          </div>
          <p className="font-semibold text-gray-900">{isEn ? 'Client created!' : '¡Cliente creado!'}</p>
          <p className="text-sm text-gray-500">{name} {isEn ? 'was added to your clients.' : 'fue agregado a tu lista de clientes.'}</p>
        </div>
      </Modal>
    )
  }

  return (
    <Modal open={open} onClose={onClose} title={isEn ? 'New client' : 'Nuevo cliente'} size="sm">
      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="c-name">{isEn ? 'Name' : 'Nombre'} <span className="text-red-500">*</span></label>
          <input id="c-name" type="text" value={name} onChange={(e) => { setName(e.target.value); setErrors((p) => ({ ...p, name: '' })) }} autoFocus className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 ${errors.name ? 'border-red-400' : 'border-gray-300'}`} />
          {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="c-email">Email <span className="text-red-500">*</span></label>
          <input id="c-email" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setErrors((p) => ({ ...p, email: '' })) }} className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 ${errors.email ? 'border-red-400' : 'border-gray-300'}`} />
          {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="c-company">{isEn ? 'Company' : 'Empresa'} <span className="text-gray-400 font-normal">({isEn ? 'optional' : 'opcional'})</span></label>
          <input id="c-company" type="text" value={company} onChange={(e) => setCompany(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500" />
        </div>
        <div className="flex justify-end gap-2 pt-1">
          <button onClick={onClose} className="rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 focus:outline-none transition-colors">{isEn ? 'Cancel' : 'Cancelar'}</button>
          <button onClick={handleSubmit} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors">{isEn ? 'Create client' : 'Crear cliente'}</button>
        </div>
      </div>
    </Modal>
  )
}
