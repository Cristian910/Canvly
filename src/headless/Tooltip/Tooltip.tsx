import {
  useState,
  useRef,
  useCallback,
  useId,
  type ReactNode,
} from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { createPortal } from 'react-dom'

type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right'

interface Coords {
  x: number
  y: number
  placement: TooltipPlacement
}

// ─── Placement Calculator ─────────────────────────────────────────────────────

function computePlacement(
  triggerRect: DOMRect,
  tooltipWidth: number,
  tooltipHeight: number
): Coords {
  const MARGIN = 10
  const vw = window.innerWidth
  const vh = window.innerHeight

  const spaceTop = triggerRect.top
  const spaceBottom = vh - triggerRect.bottom

  let placement: TooltipPlacement = 'top'

  if (spaceTop < tooltipHeight + MARGIN) {
    placement = spaceBottom >= tooltipHeight + MARGIN ? 'bottom' : 'right'
  }
  if (placement === 'right' && vw - triggerRect.right < tooltipWidth + MARGIN) {
    placement = 'left'
  }

  const centerX = triggerRect.left + triggerRect.width / 2 - tooltipWidth / 2
  const centerY = triggerRect.top + triggerRect.height / 2 - tooltipHeight / 2

  // Clamp to viewport
  const clampX = (x: number) => Math.max(MARGIN, Math.min(vw - tooltipWidth - MARGIN, x))
  const clampY = (y: number) => Math.max(MARGIN, Math.min(vh - tooltipHeight - MARGIN, y))

  const coords: Record<TooltipPlacement, { x: number; y: number }> = {
    top: { x: clampX(centerX), y: triggerRect.top - tooltipHeight - MARGIN },
    bottom: { x: clampX(centerX), y: triggerRect.bottom + MARGIN },
    left: { x: triggerRect.left - tooltipWidth - MARGIN, y: clampY(centerY) },
    right: { x: triggerRect.right + MARGIN, y: clampY(centerY) },
  }

  return { placement, ...coords[placement] }
}

// ─── Motion Variants per Placement ───────────────────────────────────────────

const INITIAL_OFFSET: Record<TooltipPlacement, { x: number; y: number }> = {
  top: { x: 0, y: 4 },
  bottom: { x: 0, y: -4 },
  left: { x: 4, y: 0 },
  right: { x: -4, y: 0 },
}

// ─── Component ────────────────────────────────────────────────────────────────

interface TooltipProps {
  content: string
  children: ReactNode
  delay?: number
}

export function Tooltip({ content, children, delay = 300 }: TooltipProps) {
  const [coords, setCoords] = useState<Coords | null>(null)
  const [visible, setVisible] = useState(false)

  const triggerRef = useRef<HTMLSpanElement>(null)
  const tooltipRef = useRef<HTMLDivElement>(null)
  const hoverTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const longPressTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const tooltipId = useId()

  // Estimated size before first paint
  const ESTIMATED_W = 180
  const ESTIMATED_H = 32

  const calculateAndShow = useCallback(() => {
    if (!triggerRef.current) return
    const rect = triggerRef.current.getBoundingClientRect()
    const tooltipRect = tooltipRef.current?.getBoundingClientRect()
    const w = tooltipRect?.width || ESTIMATED_W
    const h = tooltipRect?.height || ESTIMATED_H
    setCoords(computePlacement(rect, w, h))
    setVisible(true)
  }, [])

  const hide = useCallback(() => {
    clearTimeout(hoverTimeout.current)
    setVisible(false)
  }, [])

  // Mouse / keyboard
  const handleMouseEnter = useCallback(() => {
    hoverTimeout.current = setTimeout(calculateAndShow, delay)
  }, [delay, calculateAndShow])

  const handleMouseLeave = useCallback(() => {
    clearTimeout(hoverTimeout.current)
    hide()
  }, [hide])

  // Touch — long press opens, auto-closes after a moment
  const handleTouchStart = useCallback(() => {
    longPressTimeout.current = setTimeout(calculateAndShow, 600)
  }, [calculateAndShow])

  const handleTouchEnd = useCallback(() => {
    clearTimeout(longPressTimeout.current)
    setTimeout(hide, 1500)
  }, [hide])

  const offset = coords ? INITIAL_OFFSET[coords.placement] : { x: 0, y: 4 }

  return (
    <>
      <span
        ref={triggerRef}
        aria-describedby={visible ? tooltipId : undefined}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={calculateAndShow}
        onBlur={hide}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchMove={() => clearTimeout(longPressTimeout.current)}
        className="inline-block"
      >
        {children}
      </span>

      {createPortal(
        <AnimatePresence>
          {visible && coords && (
            <motion.div
              ref={tooltipRef}
              id={tooltipId}
              role="tooltip"
              style={{ position: 'fixed', left: coords.x, top: coords.y, zIndex: 9999 }}
              initial={{ opacity: 0, x: offset.x, y: offset.y }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.1 }}
              className="
                pointer-events-none max-w-xs rounded-lg
                bg-gray-900 px-2.5 py-1.5 text-xs text-white shadow-lg
              "
            >
              {content}
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  )
}
