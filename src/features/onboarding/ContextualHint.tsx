import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface ContextualHintProps {
  id: string
  title: string
  body: string
  position?: 'top' | 'bottom' | 'left' | 'right'
  children: React.ReactNode
  delay?: number
}

const STORAGE_KEY = 'canvly-dismissed-hints'

function getDismissed(): Set<string> {
  try { return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')) }
  catch { return new Set() }
}

function dismiss(id: string) {
  const set = getDismissed()
  set.add(id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]))
}

const POSITION_CLASSES: Record<string, string> = {
  top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
  left: 'right-full top-1/2 -translate-y-1/2 mr-2',
  right: 'left-full top-1/2 -translate-y-1/2 ml-2',
}

export function ContextualHint({ id, title, body, position = 'bottom', children, delay = 800 }: ContextualHintProps) {
  const [visible, setVisible] = useState(false)
  const [dismissed, setDismissed] = useState(() => getDismissed().has(id))
  const isEn = localStorage.getItem('canvly-locale') === 'en'

  useEffect(() => {
    if (dismissed) return
    const t = setTimeout(() => setVisible(true), delay)
    return () => clearTimeout(t)
  }, [dismissed, delay])

  const handleDismiss = () => {
    dismiss(id)
    setDismissed(true)
    setVisible(false)
  }

  if (dismissed) return <>{children}</>

  return (
    <div className="relative inline-block">
      {children}
      <AnimatePresence>
        {visible && (
          <motion.div
            className={`absolute z-50 w-[min(16rem,calc(100vw-2rem))] ${POSITION_CLASSES[position]}`}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 350, damping: 28 }}
          >
            <div className="rounded-xl border border-indigo-300 bg-indigo-600 p-3 shadow-xl">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-white">{title}</p>
                  <p className="mt-1 text-xs text-indigo-200 leading-relaxed">{body}</p>
                </div>
                <button onClick={handleDismiss} className="flex-shrink-0 rounded p-0.5 text-indigo-300 hover:text-white focus:outline-none" aria-label={isEn ? 'Close' : 'Cerrar'}>
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <button onClick={handleDismiss}
                className="mt-2 w-full rounded-lg bg-white/20 py-1 text-center text-[11px] font-semibold text-white hover:bg-white/30 transition-colors">
                {isEn ? 'Got it ✓' : 'Entendido ✓'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
