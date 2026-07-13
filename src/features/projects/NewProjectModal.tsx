import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Modal } from '@/headless/Modal/Modal'
import { Combobox } from '@/headless/Combobox/Combobox'
import { useProjectsStore } from '@/store/projects.store'
import { useAuthStore } from '@/store/auth.store'
import type { Project, ProjectStatus, Phase } from '@/types'

interface NewProjectModalProps {
  open: boolean
  onClose: () => void
}

const STATUS_OPTIONS: { value: ProjectStatus; label: string }[] = [
  { value: 'draft', label: 'Borrador / Draft' },
  { value: 'active', label: 'Activo / Active' },
]

const CURRENCY_OPTIONS = [
  { id: 'USD', label: 'USD — Dólar' },
  { id: 'EUR', label: 'EUR — Euro' },
  { id: 'ARS', label: 'ARS — Peso argentino' },
  { id: 'MXN', label: 'MXN — Peso mexicano' },
  { id: 'COP', label: 'COP — Peso colombiano' },
]

type Step = 'details' | 'template'

export function NewProjectModal({ open, onClose }: NewProjectModalProps) {
  const navigate = useNavigate()
  const { addProject, clients, templates } = useProjectsStore()
  const user = useAuthStore((s) => s.user)
  const isEn = localStorage.getItem('canvly-locale') === 'en'

  const today = new Date().toISOString().split('T')[0]
  const threeMonths = new Date(Date.now() + 90 * 86400000).toISOString().split('T')[0]

  const [step, setStep] = useState<Step>('details')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<ProjectStatus>('active')
  const [clientId, setClientId] = useState<string | null>(null)
  const [budget, setBudget] = useState('')
  const [currency, setCurrency] = useState('USD')
  const [startDate, setStartDate] = useState(today)
  const [endDate, setEndDate] = useState(threeMonths)
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const clientOptions = clients.map((c) => ({
    id: c.id,
    label: c.name,
    meta: c.company ?? c.email,
  }))

  const validate = () => {
    const errs: Record<string, string> = {}
    if (!name.trim()) errs.name = isEn ? 'Name is required' : 'El nombre es obligatorio'
    if (!clientId) errs.client = isEn ? 'Select a client' : 'Seleccioná un cliente'
    if (!budget || isNaN(Number(budget)) || Number(budget) <= 0)
      errs.budget = isEn ? 'Enter a valid budget' : 'Ingresá un presupuesto válido'
    if (!startDate) errs.startDate = isEn ? 'Start date required' : 'Fecha de inicio requerida'
    if (endDate && endDate < startDate)
      errs.endDate = isEn ? 'End date must be after start' : 'La fecha de fin debe ser posterior al inicio'
    return errs
  }

  const handleCreate = () => {
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }

    const selectedClient = clients.find((c) => c.id === clientId)!
    const id = `proj-${Date.now()}`
    const selectedTemplate = templates.find((t) => t.id === selectedTemplateId)

    // Build phases from template if selected
    const phases: Phase[] = selectedTemplate
      ? selectedTemplate.phases.map((p, i) => {
          const phaseStart = new Date(startDate)
          phaseStart.setDate(phaseStart.getDate() + i * 14)
          const phaseEnd = new Date(phaseStart)
          phaseEnd.setDate(phaseEnd.getDate() + 13)
          return {
            ...p,
            id: `ph-${Date.now()}-${i}`,
            projectId: id,
            status: 'pending' as const,
            startDate: phaseStart.toISOString().split('T')[0],
            endDate: phaseEnd.toISOString().split('T')[0],
          }
        })
      : []

    const newProject: Project = {
      id, name: name.trim(), description: description.trim(),
      status, client: selectedClient, agentId: user?.id ?? 'agent1',
      budget: Number(budget), currency, startDate, endDate: endDate || null,
      coverImageUrl: null, templateId: selectedTemplateId,
      tags: [], phases, deliveries: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    addProject(newProject)
    handleClose()
    navigate(`/app/projects/${id}`)
  }

  const handleClose = () => {
    setName(''); setDescription(''); setStatus('active')
    setClientId(null); setBudget(''); setCurrency('USD')
    setStartDate(today); setEndDate(threeMonths)
    setSelectedTemplateId(null); setErrors({}); setStep('details')
    onClose()
  }

  return (
    <Modal open={open} onClose={handleClose} title={isEn ? 'New project' : 'Nuevo proyecto'} size="lg">
      {/* Step indicator */}
      <div className="mb-5 flex items-center gap-2">
        {(['details', 'template'] as Step[]).map((s, i) => (
          <button key={s} onClick={() => step === 'template' || s === 'details' ? setStep(s) : null}
            className={`flex items-center gap-1.5 text-sm font-medium transition-colors focus:outline-none ${step === s ? 'text-indigo-700' : 'text-gray-400'}`}>
            <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${step === s ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-500'}`}>
              {i + 1}
            </span>
            {s === 'details' ? (isEn ? 'Details' : 'Detalles') : (isEn ? 'Template' : 'Plantilla')}
          </button>
        ))}
        <div className="flex-1 h-px bg-gray-200 mx-2" />
      </div>

      <AnimatePresence mode="wait">
        {step === 'details' ? (
          <motion.div key="details" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-4">
            {/* Name */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="np-name">
                {isEn ? 'Project name' : 'Nombre del proyecto'} <span className="text-red-500">*</span>
              </label>
              <input id="np-name" type="text" value={name}
                onChange={(e) => { setName(e.target.value); setErrors((p) => ({ ...p, name: '' })) }}
                placeholder={isEn ? 'Brand redesign, Website, Social campaign...' : 'Rediseño de marca, Sitio web, Campaña social...'}
                autoFocus
                className={`w-full rounded-lg border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 ${errors.name ? 'border-red-400' : 'border-gray-300'}`}
              />
              {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
            </div>

            {/* Description */}
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                {isEn ? 'Description' : 'Descripción'} <span className="text-gray-400 font-normal">({isEn ? 'optional' : 'opcional'})</span>
              </label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2}
                className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
            </div>

            {/* Client + Status */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Combobox options={clientOptions} value={clientId}
                  onChange={(id) => { setClientId(id); setErrors((p) => ({ ...p, client: '' })) }}
                  label={`${isEn ? 'Client' : 'Cliente'} *`} placeholder={isEn ? 'Search...' : 'Buscar...'} />
                {errors.client && <p className="mt-1 text-xs text-red-500">{errors.client}</p>}
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">{isEn ? 'Initial status' : 'Estado inicial'}</label>
                <select value={status} onChange={(e) => setStatus(e.target.value as ProjectStatus)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500">
                  {STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
            </div>

            {/* Budget + Currency */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  {isEn ? 'Budget' : 'Presupuesto'} <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">$</span>
                  <input type="number" min="0" step="100" value={budget}
                    onChange={(e) => { setBudget(e.target.value); setErrors((p) => ({ ...p, budget: '' })) }}
                    placeholder="5000"
                    className={`w-full rounded-lg border pl-7 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 ${errors.budget ? 'border-red-400' : 'border-gray-300'}`}
                  />
                </div>
                {errors.budget && <p className="mt-1 text-xs text-red-500">{errors.budget}</p>}
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">{isEn ? 'Currency' : 'Moneda'}</label>
                <select value={currency} onChange={(e) => setCurrency(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500">
                  {CURRENCY_OPTIONS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
                </select>
              </div>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  {isEn ? 'Start date' : 'Fecha de inicio'} <span className="text-red-500">*</span>
                </label>
                <input type="date" value={startDate}
                  onChange={(e) => { setStartDate(e.target.value); setErrors((p) => ({ ...p, startDate: '' })) }}
                  className={`w-full rounded-lg border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 ${errors.startDate ? 'border-red-400' : 'border-gray-300'}`}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  {isEn ? 'End date' : 'Fecha de cierre'} <span className="text-gray-400 font-normal">({isEn ? 'optional' : 'opcional'})</span>
                </label>
                <input type="date" value={endDate} min={startDate}
                  onChange={(e) => { setEndDate(e.target.value); setErrors((p) => ({ ...p, endDate: '' })) }}
                  className={`w-full rounded-lg border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 ${errors.endDate ? 'border-red-400' : 'border-gray-300'}`}
                />
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button onClick={() => setStep('template')}
                className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors">
                {isEn ? 'Next →' : 'Siguiente →'}
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div key="template" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-4">
            <p className="text-sm text-gray-500">
              {isEn ? 'Choose a template to start with predefined phases, or skip to start empty.' : 'Elegí una plantilla para empezar con fases predefinidas, o saltá para empezar vacío.'}
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              {/* No template option */}
              <button
                onClick={() => setSelectedTemplateId(null)}
                className={`rounded-xl border-2 p-4 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${selectedTemplateId === null ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-gray-300'}`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                  </svg>
                  <p className="font-medium text-gray-900">{isEn ? 'Empty project' : 'Proyecto vacío'}</p>
                </div>
                <p className="text-xs text-gray-500">{isEn ? 'Add phases manually from the timeline.' : 'Agregá fases manualmente desde el timeline.'}</p>
              </button>

              {templates.map((tmpl) => (
                <button key={tmpl.id}
                  onClick={() => setSelectedTemplateId(tmpl.id)}
                  className={`rounded-xl border-2 p-4 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${selectedTemplateId === tmpl.id ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-gray-300'}`}
                >
                  <div className="flex gap-1 mb-2">
                    {tmpl.phases.map((p, pi) => (
                      <div key={pi} className="h-1.5 flex-1 rounded-full" style={{ backgroundColor: p.color }} />
                    ))}
                  </div>
                  <p className="font-medium text-gray-900">{tmpl.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{tmpl.phases.length} {isEn ? 'phases' : 'fases'}</p>
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-gray-100 pt-4">
              <button onClick={() => setStep('details')}
                className="rounded-lg px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 focus:outline-none transition-colors">
                ← {isEn ? 'Back' : 'Atrás'}
              </button>
              <button onClick={handleCreate}
                className="rounded-lg bg-indigo-600 px-6 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors">
                {isEn ? 'Create project' : 'Crear proyecto'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Modal>
  )
}
