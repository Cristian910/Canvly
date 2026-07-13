import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Modal } from '@/headless/Modal/Modal'
import { Combobox, type ComboboxOption } from '@/headless/Combobox/Combobox'
import { useProjectsStore } from '@/store/projects.store'
import type { Project, ProjectStatus } from '@/types'
import { useLocale } from '@/core/i18n/useLocale'

interface SettingsTabProps {
  project: Project
  onProjectUpdate: (updated: Project) => void
  onProjectDelete: () => void
}

const STATUS_OPTIONS_ES: { value: ProjectStatus; label: string }[] = [
  { value: 'draft', label: 'Borrador' },
  { value: 'active', label: 'Activo' },
  { value: 'in_review', label: 'En revisión' },
  { value: 'completed', label: 'Completado' },
  { value: 'archived', label: 'Archivado' },
]
const STATUS_OPTIONS_EN: { value: ProjectStatus; label: string }[] = [
  { value: 'draft', label: 'Draft' },
  { value: 'active', label: 'Active' },
  { value: 'in_review', label: 'In review' },
  { value: 'completed', label: 'Completed' },
  { value: 'archived', label: 'Archived' },
]

export function SettingsTab({ project, onProjectUpdate, onProjectDelete }: SettingsTabProps) {
  const navigate = useNavigate()
  const { formatCurrency } = useLocale()
  const clients = useProjectsStore((s) => s.clients)
  const isEn = localStorage.getItem('canvly-locale') === 'en'
  const STATUS_OPTIONS = isEn ? STATUS_OPTIONS_EN : STATUS_OPTIONS_ES

  const [name, setName] = useState(project.name)
  const [status, setStatus] = useState<ProjectStatus>(project.status)
  const [budget, setBudget] = useState(String(project.budget))
  const [startDate, setStartDate] = useState(project.startDate)
  const [endDate, setEndDate] = useState(project.endDate ?? '')
  const [clientId, setClientId] = useState(project.client.id)
  const [saved, setSaved] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const clientOptions: ComboboxOption[] = clients.map((c) => ({
    id: c.id,
    label: c.name,
    meta: c.company ?? c.email,
  }))

  const validate = () => {
    const errs: Record<string, string> = {}
    if (!name.trim()) errs.name = isEn ? 'Name is required' : 'El nombre es obligatorio'
    if (!budget || isNaN(Number(budget)) || Number(budget) < 0)
      errs.budget = isEn ? 'Enter a valid budget' : 'Ingresá un presupuesto válido'
    if (!startDate) errs.startDate = isEn ? 'Start date is required' : 'La fecha de inicio es obligatoria'
    if (endDate && endDate < startDate) errs.endDate = isEn ? 'End date must be after the start date' : 'La fecha de fin debe ser posterior al inicio'
    return errs
  }

  const handleSave = () => {
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }

    const selectedClient = clients.find((c) => c.id === clientId) ?? project.client

    onProjectUpdate({
      ...project,
      name: name.trim(),
      status,
      budget: Number(budget),
      startDate,
      endDate: endDate || null,
      client: selectedClient,
      updatedAt: new Date().toISOString(),
    })

    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleDelete = () => {
    onProjectDelete()
    navigate('/app/projects')
  }

  return (
    <div className="max-w-2xl space-y-6">
      {/* General settings card */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 space-y-5">
        <h3 className="text-sm font-semibold text-gray-900">{isEn ? 'General settings' : 'Configuración general'}</h3>

        {/* Project name */}
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="settings-name">
            {isEn ? 'Project name' : 'Nombre del proyecto'}
          </label>
          <input
            id="settings-name"
            type="text"
            value={name}
            onChange={(e) => { setName(e.target.value); setErrors((p) => ({ ...p, name: '' })) }}
            className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 ${errors.name ? 'border-red-400' : 'border-gray-300'}`}
          />
          {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
        </div>

        {/* Status */}
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="settings-status">
            {isEn ? 'Status' : 'Estado'}
          </label>
          <select
            id="settings-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as ProjectStatus)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          >
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        {/* Client */}
        <Combobox
          options={clientOptions}
          value={clientId}
          onChange={setClientId}
          label={isEn ? 'Assigned client' : 'Cliente asignado'}
          placeholder={isEn ? 'Search client...' : 'Buscar cliente...'}
        />

        {/* Budget */}
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="settings-budget">
            {isEn ? 'Budget' : 'Presupuesto'} ({project.currency})
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">$</span>
            <input
              id="settings-budget"
              type="number"
              min="0"
              step="100"
              value={budget}
              onChange={(e) => { setBudget(e.target.value); setErrors((p) => ({ ...p, budget: '' })) }}
              className={`w-full rounded-lg border pl-7 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 ${errors.budget ? 'border-red-400' : 'border-gray-300'}`}
            />
          </div>
          {errors.budget && <p className="mt-1 text-xs text-red-500">{errors.budget}</p>}
          {budget && !isNaN(Number(budget)) && (
            <p className="mt-1 text-xs text-gray-400">= {formatCurrency(Number(budget), project.currency)}</p>
          )}
        </div>

        {/* Dates */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="settings-start">{isEn ? 'Start date' : 'Fecha de inicio'}</label>
            <input
              id="settings-start"
              type="date"
              value={startDate}
              onChange={(e) => { setStartDate(e.target.value); setErrors((p) => ({ ...p, startDate: '' })) }}
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 ${errors.startDate ? 'border-red-400' : 'border-gray-300'}`}
            />
            {errors.startDate && <p className="mt-1 text-xs text-red-500">{errors.startDate}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="settings-end">
              {isEn ? 'Close date' : 'Fecha de cierre'} <span className="text-gray-400 font-normal">{isEn ? '(optional)' : '(opcional)'}</span>
            </label>
            <input
              id="settings-end"
              type="date"
              value={endDate}
              min={startDate}
              onChange={(e) => { setEndDate(e.target.value); setErrors((p) => ({ ...p, endDate: '' })) }}
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 ${errors.endDate ? 'border-red-400' : 'border-gray-300'}`}
            />
            {errors.endDate && <p className="mt-1 text-xs text-red-500">{errors.endDate}</p>}
          </div>
        </div>

        {/* Save button */}
        <div className="flex items-center gap-3 pt-1">
          <button
            onClick={handleSave}
            className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors"
          >
            {isEn ? 'Save changes' : 'Guardar cambios'}
          </button>
          <AnimatePresence>
            {saved && (
              <motion.p
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="text-sm text-green-600 font-medium"
              >
                {isEn ? '✓ Changes saved' : '✓ Cambios guardados'}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Danger zone */}
      <div className="rounded-xl border border-red-200 bg-red-50/50 p-6">
        <h3 className="mb-1 text-sm font-semibold text-red-700">{isEn ? 'Danger zone' : 'Zona peligrosa'}</h3>
        <p className="mb-4 text-xs text-red-500">
          {isEn
            ? 'Deleting the project permanently erases all phases, deliveries, and comments. This action cannot be undone.'
            : 'Eliminar el proyecto borra permanentemente todas las fases, entregas y comentarios. Esta acción no se puede deshacer.'}
        </p>
        <button
          onClick={() => setDeleteOpen(true)}
          className="rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 transition-colors"
        >
          {isEn ? 'Delete project' : 'Eliminar proyecto'}
        </button>
      </div>

      {/* Delete confirmation */}
      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title={isEn ? 'Delete project' : 'Eliminar proyecto'}
        size="sm"
      >
        <p className="text-sm text-gray-600">
          {isEn ? (
            <>Delete <strong className="text-gray-900">{project.name}</strong>? This action is permanent and cannot be undone.</>
          ) : (
            <>¿Eliminás <strong className="text-gray-900">{project.name}</strong>? Esta acción es permanente y no se puede deshacer.</>
          )}
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            onClick={() => setDeleteOpen(false)}
            className="rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 focus:outline-none transition-colors"
          >
            {isEn ? 'Cancel' : 'Cancelar'}
          </button>
          <button
            onClick={handleDelete}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 transition-colors"
          >
            {isEn ? 'Yes, delete' : 'Sí, eliminar'}
          </button>
        </div>
      </Modal>
    </div>
  )
}
