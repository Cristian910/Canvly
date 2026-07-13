import { useState, useEffect } from 'react'
import { Modal } from '@/headless/Modal/Modal'
import type { Phase, PhaseStatus } from '@/types'

const PHASE_COLORS = [
  '#6366f1', '#8b5cf6', '#a78bfa', '#ec4899', '#f43f5e',
  '#f97316', '#eab308', '#22c55e', '#0ea5e9', '#14b8a6',
]

interface EditPhaseModalProps {
  open: boolean
  onClose: () => void
  phase: Phase | null
  onSave: (updated: Phase) => void
}

export function EditPhaseModal({ open, onClose, phase, onSave }: EditPhaseModalProps) {
  const isEn = localStorage.getItem('canvly-locale') === 'en'
  const [name, setName] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [color, setColor] = useState(PHASE_COLORS[0])
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<PhaseStatus>('pending')
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (phase) {
      setName(phase.name)
      setStartDate(phase.startDate)
      setEndDate(phase.endDate)
      setColor(phase.color)
      setDescription(phase.description ?? '')
      setStatus(phase.status)
      setErrors({})
    }
  }, [phase])

  const validate = () => {
    const errs: Record<string, string> = {}
    if (!name.trim()) errs.name = isEn ? 'Name is required' : 'El nombre es obligatorio'
    if (!startDate) errs.startDate = isEn ? 'Select a start date' : 'Seleccioná una fecha de inicio'
    if (!endDate) errs.endDate = isEn ? 'Select an end date' : 'Seleccioná una fecha de fin'
    if (startDate && endDate && endDate <= startDate)
      errs.endDate = isEn ? 'End date must be after the start date' : 'La fecha de fin debe ser posterior al inicio'
    return errs
  }

  const handleSave = () => {
    if (!phase) return
    const errs = validate()
    if (Object.keys(errs).length > 0) { setErrors(errs); return }

    onSave({
      ...phase,
      name: name.trim(),
      startDate,
      endDate,
      color,
      description: description.trim() || null,
      status,
    })
    onClose()
  }

  if (!phase) return null

  return (
    <Modal open={open} onClose={onClose} title={isEn ? 'Edit phase' : 'Editar fase'} size="md">
      <div className="space-y-4">
        {/* Name */}
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="edit-phase-name">
            {isEn ? 'Name' : 'Nombre'} <span className="text-red-500">*</span>
          </label>
          <input
            id="edit-phase-name"
            type="text"
            value={name}
            onChange={(e) => { setName(e.target.value); setErrors((p) => ({ ...p, name: '' })) }}
            autoFocus
            className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 ${errors.name ? 'border-red-400' : 'border-gray-300'}`}
          />
          {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
        </div>

        {/* Dates */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="edit-phase-start">{isEn ? 'Start' : 'Inicio'}</label>
            <input
              id="edit-phase-start"
              type="date"
              value={startDate}
              onChange={(e) => { setStartDate(e.target.value); setErrors((p) => ({ ...p, startDate: '' })) }}
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 ${errors.startDate ? 'border-red-400' : 'border-gray-300'}`}
            />
            {errors.startDate && <p className="mt-1 text-xs text-red-500">{errors.startDate}</p>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="edit-phase-end">{isEn ? 'End' : 'Fin'}</label>
            <input
              id="edit-phase-end"
              type="date"
              value={endDate}
              min={startDate}
              onChange={(e) => { setEndDate(e.target.value); setErrors((p) => ({ ...p, endDate: '' })) }}
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 ${errors.endDate ? 'border-red-400' : 'border-gray-300'}`}
            />
            {errors.endDate && <p className="mt-1 text-xs text-red-500">{errors.endDate}</p>}
          </div>
        </div>

        {/* Status */}
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="edit-phase-status">{isEn ? 'Status' : 'Estado'}</label>
          <select
            id="edit-phase-status"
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
                className={`h-7 w-7 rounded-full transition-transform focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-500 ${color === c ? 'scale-110 ring-2 ring-offset-2 ring-gray-600' : 'hover:scale-105'}`}
                aria-label={`${isEn ? 'Color' : 'Color'} ${c}`}
              />
            ))}
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700" htmlFor="edit-phase-desc">
            {isEn ? 'Description' : 'Descripción'} <span className="text-gray-400 font-normal">{isEn ? '(optional)' : '(opcional)'}</span>
          </label>
          <textarea
            id="edit-phase-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2 pt-1">
          <button
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 transition-colors"
          >
            {isEn ? 'Cancel' : 'Cancelar'}
          </button>
          <button
            onClick={handleSave}
            className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors"
          >
            {isEn ? 'Save changes' : 'Guardar cambios'}
          </button>
        </div>
      </div>
    </Modal>
  )
}
