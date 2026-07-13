import {
  useEffect,
  useRef,
  useCallback,
  useId,
  type ReactNode,
} from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { createPortal } from 'react-dom'

// ─── Focus Trap Utility ───────────────────────────────────────────────────────

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), textarea:not([disabled]), ' +
        'input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ).filter((el) => !el.closest('[hidden]') && el.offsetParent !== null)
}

// ─── Modal ────────────────────────────────────────────────────────────────────

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

const SIZE_CLASSES: Record<string, string> = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
}

export function Modal({ open, onClose, title, children, className, size = 'md' }: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const titleId = useId()
  // Stores the element that triggered the modal — restored on close
  const triggerRef = useRef<Element | null>(null)

  useEffect(() => {
    if (open) {
      triggerRef.current = document.activeElement
      document.body.style.overflow = 'hidden'

      requestAnimationFrame(() => {
        if (!dialogRef.current) return
        const focusables = getFocusableElements(dialogRef.current)
        focusables[0]?.focus()
      })
    } else {
      document.body.style.overflow = ''
      if (triggerRef.current instanceof HTMLElement) {
        triggerRef.current.focus()
      }
    }

    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
        return
      }

      if (e.key !== 'Tab') return

      const focusables = getFocusableElements(dialogRef.current!)
      if (focusables.length === 0) return

      const first = focusables[0]
      const last = focusables[focusables.length - 1]

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault()
          last.focus()
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    },
    [onClose]
  )

  return createPortal(
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Dialog */}
          <motion.div
            key="dialog"
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className={`
              fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)]
              ${SIZE_CLASSES[size]}
              max-h-[90dvh] overflow-y-auto
              -translate-x-1/2 -translate-y-1/2
              rounded-2xl bg-white p-6 shadow-2xl
              ${className ?? ''}
            `}
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6 }}
            transition={{
              /*
               * Entry: spring — the modal "arrives" with physical weight.
               * stiffness: 350 — fast enough to feel immediate
               * damping: 28 — subtle bounce at the end, not jarring
               * Exit: AnimatePresence uses the exit values with a quicker ease
               * so closing doesn't feel sticky.
               */
              type: 'spring',
              stiffness: 350,
              damping: 28,
            }}
            onKeyDown={handleKeyDown}
          >
            {/* Header */}
            <div className="mb-5 flex items-start justify-between gap-4">
              <h2
                id={titleId}
                className="text-lg font-semibold leading-tight text-gray-900"
              >
                {title}
              </h2>
              <button
                onClick={onClose}
                aria-label="Cerrar"
                className="
                  flex-shrink-0 rounded-lg p-1.5 text-gray-400
                  hover:bg-gray-100 hover:text-gray-700
                  focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500
                  transition-colors
                "
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {children}
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  )
}
