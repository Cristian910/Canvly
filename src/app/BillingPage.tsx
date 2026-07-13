import { useState } from 'react'
import { motion } from 'framer-motion'
import { Modal } from '@/headless/Modal/Modal'
import { useProjectsStore } from '@/store/projects.store'
import { useLocale } from '@/core/i18n/useLocale'
import type { Invoice } from '@/types'

type InvoiceStatus = Invoice['status']

const STATUS_STYLES: Record<InvoiceStatus, { bg: string; text: string; label: string; labelEn: string }> = {
  draft:     { bg: 'bg-gray-100',   text: 'text-gray-600',  label: 'Borrador',   labelEn: 'Draft' },
  sent:      { bg: 'bg-blue-50',    text: 'text-blue-700',  label: 'Enviada',    labelEn: 'Sent' },
  paid:      { bg: 'bg-green-50',   text: 'text-green-700', label: 'Pagada',     labelEn: 'Paid' },
  overdue:   { bg: 'bg-red-50',     text: 'text-red-700',   label: 'Vencida',    labelEn: 'Overdue' },
  cancelled: { bg: 'bg-gray-50',    text: 'text-gray-400',  label: 'Cancelada',  labelEn: 'Cancelled' },
}

export function BillingPage() {
  const { invoices, updateInvoice, deleteInvoice, projects, plan } = useProjectsStore()
  const { formatCurrency, formatDate } = useLocale()
  const isEn = localStorage.getItem('canvly-locale') === 'en'

  const [filter, setFilter] = useState<InvoiceStatus | 'all'>('all')
  const [selected, setSelected] = useState<Invoice | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  const filtered = filter === 'all' ? invoices : invoices.filter((i) => i.status === filter)

  const totalPaid = invoices.filter((i) => i.status === 'paid').reduce((s, i) => s + i.amount, 0)
  const totalPending = invoices.filter((i) => i.status === 'sent').reduce((s, i) => s + i.amount, 0)
  const totalOverdue = invoices.filter((i) => i.status === 'overdue').reduce((s, i) => s + i.amount, 0)
  const totalProjects = projects.reduce((s, p) => s + p.budget, 0)

  const markPaid = (inv: Invoice) => {
    updateInvoice({ ...inv, status: 'paid', paidAt: new Date().toISOString().split('T')[0] })
    if (selected?.id === inv.id) setSelected({ ...inv, status: 'paid', paidAt: new Date().toISOString().split('T')[0] })
  }

  const markSent = (inv: Invoice) => {
    updateInvoice({ ...inv, status: 'sent' })
    if (selected?.id === inv.id) setSelected({ ...inv, status: 'sent' })
  }

  const handleDelete = (id: string) => {
    deleteInvoice(id)
    setConfirmDelete(null)
    if (selected?.id === id) setSelected(null)
  }

  const storagePercent = Math.round((plan.usedStorageGB / plan.maxStorageGB) * 100)

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-gray-200 bg-white px-4 py-3 sm:px-6 sm:py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold text-gray-900">{isEn ? 'Billing' : 'Facturación'}</h1>
            <p className="text-sm text-gray-500">{invoices.length} {isEn ? 'invoices' : 'facturas'}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`rounded-full px-3 py-1 text-xs font-semibold bg-indigo-100 text-indigo-700`}>
              {plan.name} · ${plan.price}/{isEn ? 'mo' : 'mes'}
            </span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4 sm:p-6 space-y-6">
        {/* Summary cards */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: isEn ? 'Total projected' : 'Total proyectado', value: formatCurrency(totalProjects, 'USD'), color: 'text-gray-900', delay: 0 },
            { label: isEn ? 'Collected' : 'Cobrado', value: formatCurrency(totalPaid, 'USD'), color: 'text-green-700', delay: 0.06, sub: `${invoices.filter((i) => i.status === 'paid').length} fact.` },
            { label: isEn ? 'Pending' : 'Pendiente', value: formatCurrency(totalPending, 'USD'), color: 'text-blue-700', delay: 0.12, sub: `${invoices.filter((i) => i.status === 'sent').length} fact.` },
            { label: isEn ? 'Overdue' : 'Vencido', value: formatCurrency(totalOverdue, 'USD'), color: 'text-red-700', delay: 0.18, sub: `${invoices.filter((i) => i.status === 'overdue').length} fact.` },
          ].map((card) => (
            <motion.div key={card.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: card.delay }}
              className="rounded-xl border border-gray-200 bg-white p-4">
              <p className="text-xs text-gray-400 font-medium">{card.label}</p>
              <p className={`mt-1 text-xl font-bold ${card.color}`}>{card.value}</p>
              {card.sub && <p className="mt-1 text-xs text-gray-400">{card.sub}</p>}
            </motion.div>
          ))}
        </div>

        {/* Storage usage */}
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-gray-700">{isEn ? 'Storage' : 'Almacenamiento'}</p>
            <p className="text-sm text-gray-500">{plan.usedStorageGB} / {plan.maxStorageGB} GB</p>
          </div>
          <div className="h-2 w-full rounded-full bg-gray-100">
            <div
              className={`h-full rounded-full transition-all ${storagePercent > 80 ? 'bg-amber-500' : 'bg-indigo-500'}`}
              style={{ width: `${storagePercent}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs text-gray-400">{storagePercent}% {isEn ? 'used' : 'utilizado'}</p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-1.5" role="group">
          {(['all', 'paid', 'sent', 'overdue', 'draft', 'cancelled'] as const).map((s) => (
            <button key={s} onClick={() => setFilter(s)} aria-pressed={filter === s}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                filter === s ? 'bg-gray-900 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}>
              {s === 'all' ? (isEn ? 'All' : 'Todas') : isEn ? STATUS_STYLES[s].labelEn : STATUS_STYLES[s].label}
            </button>
          ))}
        </div>

        {/* Invoices table */}
        <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white">
          <table className="min-w-[720px] w-full divide-y divide-gray-100">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">#</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">{isEn ? 'Project' : 'Proyecto'}</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">{isEn ? 'Client' : 'Cliente'}</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-gray-400">{isEn ? 'Amount' : 'Monto'}</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">{isEn ? 'Due date' : 'Vencimiento'}</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-400">{isEn ? 'Status' : 'Estado'}</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map((inv, i) => {
                const s = STATUS_STYLES[inv.status]
                return (
                  <motion.tr key={inv.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-4 py-3 text-xs font-mono text-gray-400">{inv.id}</td>
                    <td className="px-4 py-3 max-w-[160px]">
                      <p className="text-sm font-medium text-gray-900 truncate">{inv.projectName}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{inv.clientName}</td>
                    <td className="px-4 py-3 text-right text-sm font-semibold text-gray-900">
                      {formatCurrency(inv.amount, inv.currency)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">
                      {formatDate(inv.dueDate)}
                      {inv.paidAt && <span className="ml-1 text-xs text-green-500">✓ {formatDate(inv.paidAt)}</span>}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${s.bg} ${s.text}`}>
                        {isEn ? s.labelEn : s.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => setSelected(inv)}
                        className="rounded-lg px-2.5 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-50 focus:outline-none transition-colors">
                        {isEn ? 'View' : 'Ver'}
                      </button>
                    </td>
                  </motion.tr>
                )
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-12 text-center text-sm text-gray-400">{isEn ? 'No invoices' : 'Sin facturas'}</td></tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Revenue by project */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5">
          <h2 className="mb-4 text-sm font-semibold text-gray-900">{isEn ? 'Revenue by project' : 'Ingresos por proyecto'}</h2>
          <div className="space-y-4">
            {projects.map((project) => {
              const projInvoices = invoices.filter((i) => i.projectId === project.id)
              const paid = projInvoices.filter((i) => i.status === 'paid').reduce((s, i) => s + i.amount, 0)
              const pct = project.budget > 0 ? Math.round((paid / project.budget) * 100) : 0
              return (
                <div key={project.id}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-sm flex-shrink-0" style={{ backgroundColor: project.phases[0]?.color ?? '#6366f1' }} />
                      <span className="font-medium text-gray-800 truncate max-w-[200px]">{project.name}</span>
                    </div>
                    <span className="text-gray-500 text-xs">
                      {formatCurrency(paid, project.currency)} / {formatCurrency(project.budget, project.currency)}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-gray-100">
                    <div className="h-full rounded-full bg-indigo-500 transition-all duration-500" style={{ width: `${pct}%` }} />
                  </div>
                  <p className="mt-0.5 text-right text-xs text-gray-400">{pct}% {isEn ? 'collected' : 'cobrado'}</p>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Invoice detail modal */}
      <Modal open={selected !== null} onClose={() => setSelected(null)} title={selected?.id ?? ''} size="md">
        {selected && (() => {
          const s = STATUS_STYLES[selected.status]
          return (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-gray-900">{selected.projectName}</p>
                  <p className="text-sm text-gray-500">{selected.clientName} · {selected.clientEmail}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${s.bg} ${s.text}`}>{isEn ? s.labelEn : s.label}</span>
              </div>

              {/* Items */}
              <div className="rounded-xl border border-gray-200 overflow-hidden">
                <table className="min-w-full divide-y divide-gray-100">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left text-xs text-gray-400">{isEn ? 'Description' : 'Descripción'}</th>
                      <th className="px-3 py-2 text-center text-xs text-gray-400">{isEn ? 'Qty' : 'Cant.'}</th>
                      <th className="px-3 py-2 text-right text-xs text-gray-400">{isEn ? 'Unit price' : 'Precio unit.'}</th>
                      <th className="px-3 py-2 text-right text-xs text-gray-400">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {selected.items.map((item) => (
                      <tr key={item.id}>
                        <td className="px-3 py-2 text-sm text-gray-800">{item.description}</td>
                        <td className="px-3 py-2 text-center text-sm text-gray-600">{item.quantity}</td>
                        <td className="px-3 py-2 text-right text-sm text-gray-600">{formatCurrency(item.unitPrice, selected.currency)}</td>
                        <td className="px-3 py-2 text-right text-sm font-semibold text-gray-900">{formatCurrency(item.total, selected.currency)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gray-50">
                    <tr>
                      <td colSpan={3} className="px-3 py-2 text-right text-sm font-semibold text-gray-700">Total</td>
                      <td className="px-3 py-2 text-right text-base font-bold text-gray-900">{formatCurrency(selected.amount, selected.currency)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs text-gray-400">{isEn ? 'Issue date' : 'Fecha de emisión'}</p>
                  <p className="font-medium text-gray-800">{formatDate(selected.issueDate)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">{isEn ? 'Due date' : 'Vencimiento'}</p>
                  <p className={`font-medium ${selected.status === 'overdue' ? 'text-red-600' : 'text-gray-800'}`}>{formatDate(selected.dueDate)}</p>
                </div>
                {selected.paidAt && (
                  <div>
                    <p className="text-xs text-gray-400">{isEn ? 'Paid on' : 'Pagada el'}</p>
                    <p className="font-medium text-green-700">{formatDate(selected.paidAt)}</p>
                  </div>
                )}
              </div>

              {selected.notes && (
                <div className="rounded-xl bg-gray-50 px-3 py-2.5">
                  <p className="text-xs text-gray-400 mb-0.5">{isEn ? 'Notes' : 'Notas'}</p>
                  <p className="text-sm text-gray-600">{selected.notes}</p>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-4">
                {selected.status === 'draft' && (
                  <button onClick={() => markSent(selected)}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none transition-colors">
                    {isEn ? 'Mark as sent' : 'Marcar como enviada'}
                  </button>
                )}
                {(selected.status === 'sent' || selected.status === 'overdue') && (
                  <button onClick={() => markPaid(selected)}
                    className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 focus:outline-none transition-colors">
                    {isEn ? 'Mark as paid' : 'Marcar como pagada'}
                  </button>
                )}
                <button onClick={() => setConfirmDelete(selected.id)}
                  className="ml-auto rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 focus:outline-none transition-colors">
                  {isEn ? 'Delete' : 'Eliminar'}
                </button>
              </div>
            </div>
          )
        })()}
      </Modal>

      {/* Delete confirmation */}
      <Modal open={confirmDelete !== null} onClose={() => setConfirmDelete(null)} title={isEn ? 'Delete invoice' : 'Eliminar factura'} size="sm">
        <p className="text-sm text-gray-600">
          {isEn ? 'Delete this invoice permanently? This cannot be undone.' : '¿Eliminás esta factura permanentemente? Esta acción no se puede deshacer.'}
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button onClick={() => setConfirmDelete(null)} className="rounded-lg px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 focus:outline-none transition-colors">
            {isEn ? 'Cancel' : 'Cancelar'}
          </button>
          <button onClick={() => confirmDelete && handleDelete(confirmDelete)}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 focus:outline-none transition-colors">
            {isEn ? 'Delete' : 'Eliminar'}
          </button>
        </div>
      </Modal>
    </div>
  )
}
