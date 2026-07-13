import { useState } from 'react'
import { Modal } from '@/headless/Modal/Modal'
import type { Phase, PhaseStatus } from '@/types'

const PHASE_COLORS = [
  '#6366f1', '#8b5cf6', '#a78bfa', '#ec4899', '#f43f5e',
  '#f97316', '#eab308', '#22c55e', '#0ea5e9', '#14b8a6',
]

interface AddPhaseModalProps {
  open: boolean
  onClose: () => void
  projectId: string
  existingPhases: Phase[]
  onAdd: (phase: Phase) => void
}

export function AddPhaseModal({
  open,
  onClose,
  projectId,
  existingPhases,
  onAdd,
}: AddPhaseModalProps) {
  const isEn = localStorage.getItem('canvly-locale') === 'en'
  const today = new Date().toISOString().split('T')[0]
  const weekFromNow = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]

  const [name, setName] = useState('')
  const [startDate, setStartDate] = useState(today)
  const [endDate, setEndDate] = useState(weekFromNow)
  const [color, setColor] = useState(PHASE_COLORS[0])
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<PhaseStatus>('pending')
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validate = () => {
    const errs: Record<string, string> = {}
    if (!name.trim()) errs.name = isEn ? 'Name is required' : 'El nombre es obligatorio'
    if (!startDate) errs.startDate = isEn ? 'Select a start date' : 'Seleccioná una fecha de inicio'
    if (!endDate) errs.endDate = isEn ? 'Select an end date' : 'Seleccioná una fecha de fin'
    if (startDate && endDate && endDate <= startDate)
      errs.endDate = isEn ? 'End date must be after the start date' : 'La fecha de fin debe ser posterior al inicio'
    return errs
  }

  const handleSubmit = () => {
    const errs = validate()
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }

    const newPhase: Phase = {
      id: `ph-${Date.now()}`,
      projectId,
      name: name.trim(),
      status,
      startDate,
      endDate,
      order: existingPhases.length,
      dependsOn: [],
      color,
      description: description.trim() || null,
    }

    onAdd(newPhase)
    handleClose()
  }

  const handleClose = () => {
    setName('')
    setStartDate(today)
    setEndDate(weekFromNow)
    setColor(PHASE_COLORS[0])
    setDescription('')
    setStatus('pending')
    setErrors({})
    onClose()
  }

  return (
    <Modal open={open} onClose={handleClose} title={isEn ? 'New phase' : 'Nueva fase'} size="md">
      <div className="space-y-4">
        {/* Name */}
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="phase-name">
            {isEn ? 'Name' : 'Nombre'} <span className="text-red-500">*</span>
          </label>
          <input
            id="phase-name"
            type="text"
            value={name}
            onChange={(e) => { setName(e.target.value); setErrors((p) => ({ ...p, name: '' })) }}
            placeholder={isEn ? 'e.g. Design, Review, Delivery...' : 'ej. Diseño, Revisión, Entrega...'}
            autoFocus
            className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 ${
              errors.name ? 'border-red-400' : 'border-gray-300'
            }`}
          />
          {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
        </div>

        {/* Dates */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="phase-start">
              {isEn ? 'Start' : 'Inicio'} <span className="text-red-500">*</span>
            </label>
            <input
              id="phase-start"
              type="date"
              value={startDate}
              onChange={(e) => { setStartDate(e.target.value); setErrors((p) => ({ ...p, startDate: '' })) }}
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 ${
                errors.startDate ? 'border-red-400' : 'border-gray-300'
              }`}
            />
            {errors.startDate && <p className="mt-1 text-xs text-red-500">{errors.startDate}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="phase-end">
              {isEn ? 'End' : 'Fin'} <span className="text-red-500">*</span>
            </label>
            <input
              id="phase-end"
              type="date"
              value={endDate}
              min={startDate}
              onChange={(e) => { setEndDate(e.target.value); setErrors((p) => ({ ...p, endDate: '' })) }}
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 ${
                errors.endDate ? 'border-red-400' : 'border-gray-300'
              }`}
            />
            {errors.endDate && <p className="mt-1 text-xs text-red-500">{errors.endDate}</p>}
          </div>
        </div>

        {/* Status */}
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="phase-status">
            {isEn ? 'Initial status' : 'Estado inicial'}
          </label>
          <select
            id="phase-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as PhaseStatus)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          >
            <option value="pending">{isEn ? 'Pending' : 'Pendiente'}</option>
            <option value="in_progress">{isEn ? 'In progress' : 'En progreso'}</option>
            <option value="blocked">{isEn ? 'Blocked' : 'Bloqueada'}</option>
            <option value="completed">{isEn ? 'Completed' : 'Completada'}</option>
          </select>
        </div>

        {/* Color */}
        <div>
          <p className="mb-2 text-sm font-medium text-gray-700">{isEn ? 'Color' : 'Color'}</p>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={isEn ? 'Phase color' : 'Color de la fase'}>
            {PHASE_COLORS.map((c) => (
              <button
                key={c}
                role="radio"
                aria-checked={color === c}
                onClick={() => setColor(c)}
                style={{ backgroundColor: c }}
                className={`h-7 w-7 rounded-full transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-500 ${
                  color === c ? 'scale-110 ring-2 ring-offset-2 ring-gray-600' : 'hover:scale-105'
                }`}
                aria-label={`${isEn ? 'Color' : 'Color'} ${c}`}
              />
            ))}
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="phase-desc">
            {isEn ? 'Description' : 'Descripción'} <span className="text-gray-400 font-normal">{isEn ? '(optional)' : '(opcional)'}</span>
          </label>
          <textarea
            id="phase-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            placeholder={isEn ? 'What this phase covers...' : 'Qué incluye esta fase...'}
            className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>

        {/* Preview */}
        <div className="rounded-lg border border-gray-100 bg-gray-50 p-3">
          <p className="mb-1.5 text-xs font-medium text-gray-400 uppercase tracking-wider">{isEn ? 'Preview' : 'Vista previa'}</p>
          <div
            className="flex h-9 items-center rounded-md px-3 text-sm font-medium text-white"
            style={{ backgroundColor: color, width: '70%' }}
          >
            {name || (isEn ? 'Phase name' : 'Nombre de la fase')}
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2 pt-1">
          <button
            onClick={handleClose}
            className="rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 transition-colors"
          >
            {isEn ? 'Cancel' : 'Cancelar'}
          </button>
          <button
            onClick={handleSubmit}
            className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors"
          >
            {isEn ? 'Add phase' : 'Agregar fase'}
          </button>
        </div>
      </div>
    </Modal>
  )
}
