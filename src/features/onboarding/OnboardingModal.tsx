import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Modal } from '@/headless/Modal/Modal'

interface OnboardingStep {
  icon: React.ReactNode
  title: string
  description: string
}

const ICONS = [
  <svg className="h-8 w-8 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} key="i1">
    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 9v7.5" />
  </svg>,
  <svg className="h-8 w-8 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} key="i2">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.745 3.745 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.745 3.745 0 013.296-1.043A3.745 3.745 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.745 3.745 0 013.296 1.043 3.745 3.745 0 011.043 3.296A3.745 3.745 0 0121 12z" />
  </svg>,
  <svg className="h-8 w-8 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} key="i3">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
  </svg>,
  <svg className="h-8 w-8 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} key="i4">
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
  </svg>,
]

const STEPS_ES: Omit<OnboardingStep, 'icon'>[] = [
  { title: 'Timeline interactivo', description: 'Arrastrá las fases para moverlas en el tiempo. El sistema detecta conflictos automáticamente y desplaza las fases que se superponen. Usá pinch en tablet o Ctrl+scroll para hacer zoom entre vista de días, semanas y meses.' },
  { title: 'Entregas y revisiones', description: 'Subí entregas a cada fase del proyecto. El cliente recibe acceso al portal para aprobar o solicitar revisiones. Cada entrega lleva historial de versiones y comentarios posicionados sobre el archivo.' },
  { title: 'Portal del cliente', description: 'Cada cliente ve solo sus proyectos en una interfaz simplificada. Sin la complejidad del panel de agente — solo progreso, entregas pendientes y un espacio para dejar feedback.' },
  { title: 'Todo en un lugar', description: 'Gestioná múltiples proyectos desde el panel de agente. Click derecho sobre una fase en el timeline para editarla, duplicarla o eliminarla. El menú contextual también funciona con long press en tablet.' },
]

const STEPS_EN: Omit<OnboardingStep, 'icon'>[] = [
  { title: 'Interactive timeline', description: 'Drag phases to move them in time. The system automatically detects conflicts and shifts overlapping phases. Use pinch on tablet or Ctrl+scroll to zoom between day, week, and month views.' },
  { title: 'Deliveries and reviews', description: 'Upload deliveries to each phase of the project. The client gets portal access to approve or request revisions. Every delivery keeps a version history and positioned comments on the file.' },
  { title: 'Client portal', description: 'Each client only sees their own projects in a simplified interface. No agent-panel complexity — just progress, pending deliveries, and a space to leave feedback.' },
  { title: 'Everything in one place', description: 'Manage multiple projects from the agent panel. Right-click a phase on the timeline to edit, duplicate, or delete it. The context menu also works with long-press on tablet.' },
]

const STORAGE_KEY = 'canvly-onboarding-seen'

export function OnboardingModal() {
  const [open, setOpen] = useState(false)
  const [step, setStep] = useState(0)
  const isEn = localStorage.getItem('canvly-locale') === 'en'
  const STEPS: OnboardingStep[] = (isEn ? STEPS_EN : STEPS_ES).map((s, i) => ({ ...s, icon: ICONS[i] }))

  useEffect(() => {
    const seen = localStorage.getItem(STORAGE_KEY)
    if (!seen) {
      // Small delay so the app renders first
      const t = setTimeout(() => setOpen(true), 600)
      return () => clearTimeout(t)
    }
  }, [])

  const handleClose = () => {
    localStorage.setItem(STORAGE_KEY, '1')
    setOpen(false)
  }

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      setStep((s) => s + 1)
    } else {
      handleClose()
    }
  }

  const handlePrev = () => setStep((s) => Math.max(0, s - 1))

  const current = STEPS[step]
  const isLast = step === STEPS.length - 1

  return (
    <Modal open={open} onClose={handleClose} title={isEn ? 'Welcome to Canvly' : 'Bienvenido a Canvly'} size="md">
      <div className="space-y-6">
        {/* Step indicator */}
        <div className="flex items-center gap-1.5">
          {STEPS.map((_, i) => (
            <button
              key={i}
              onClick={() => setStep(i)}
              aria-label={isEn ? `Step ${i + 1}` : `Paso ${i + 1}`}
              aria-current={i === step ? 'step' : undefined}
              className={`h-1.5 rounded-full transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                i === step ? 'w-8 bg-indigo-600' : 'w-1.5 bg-gray-200 hover:bg-gray-300'
              }`}
            />
          ))}
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.18 }}
            className="space-y-4"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50">
              {current.icon}
            </div>
            <div>
              <h3 className="text-base font-semibold text-gray-900">{current.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-gray-500">{current.description}</p>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Actions */}
        <div className="flex items-center justify-between pt-2">
          <button
            onClick={handleClose}
            className="text-sm text-gray-400 hover:text-gray-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 rounded transition-colors"
          >
            {isEn ? 'Skip tour' : 'Saltar tour'}
          </button>

          <div className="flex gap-2">
            {step > 0 && (
              <button
                onClick={handlePrev}
                className="rounded-lg px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-400 transition-colors"
              >
                {isEn ? 'Back' : 'Atrás'}
              </button>
            )}
            <button
              onClick={handleNext}
              className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors"
            >
              {isLast ? (isEn ? 'Get started' : 'Empezar') : (isEn ? 'Next' : 'Siguiente')}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  )
}
