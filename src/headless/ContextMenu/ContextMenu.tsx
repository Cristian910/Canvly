import {
  useState,
  useRef,
  useCallback,
  useEffect,
  useId,
  type ReactNode,
} from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { createPortal } from 'react-dom'

export interface ContextMenuItem {
  id: string
  label: string
  icon?: ReactNode
  destructive?: boolean
  disabled?: boolean
  onSelect: () => void
}

interface ContextMenuProps {
  items: ContextMenuItem[]
  children: ReactNode
}

interface MenuPosition {
  x: number
  y: number
}

export function ContextMenu({ items, children }: ContextMenuProps) {
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState<MenuPosition>({ x: 0, y: 0 })
  const [activeIndex, setActiveIndex] = useState(0)

  const menuRef = useRef<HTMLDivElement>(null)
  const longPressRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const menuId = useId()

  const ESTIMATED_W = 200
  const ITEM_H = 38
  const MARGIN = 8

  const openAt = useCallback(
    (clientX: number, clientY: number) => {
      const estimatedH = items.length * ITEM_H + 8
      const adjX =
        clientX + ESTIMATED_W > window.innerWidth - MARGIN
          ? clientX - ESTIMATED_W
          : clientX
      const adjY =
        clientY + estimatedH > window.innerHeight - MARGIN
          ? clientY - estimatedH
          : clientY

      setPosition({ x: Math.max(MARGIN, adjX), y: Math.max(MARGIN, adjY) })
      setActiveIndex(0)
      setOpen(true)
    },
    [items.length]
  )

  const close = useCallback(() => setOpen(false), [])

  const handleContextMenu = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault()
      openAt(e.clientX, e.clientY)
    },
    [openAt]
  )

  // Touch — long press
  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      const t = e.touches[0]
      longPressRef.current = setTimeout(() => {
        openAt(t.clientX, t.clientY)
      }, 600)
    },
    [openAt]
  )

  const handleTouchEnd = useCallback(() => clearTimeout(longPressRef.current), [])

  const handleTouchMove = useCallback(() => clearTimeout(longPressRef.current), [])

  useEffect(() => {
    if (!open) return

    const handlePointerDown = (e: PointerEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) close()
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'Escape':
          e.preventDefault()
          close()
          break
        case 'ArrowDown':
          e.preventDefault()
          setActiveIndex((i) => Math.min(i + 1, items.length - 1))
          break
        case 'ArrowUp':
          e.preventDefault()
          setActiveIndex((i) => Math.max(i - 1, 0))
          break
        case 'Enter':
        case ' ':
          e.preventDefault()
          if (!items[activeIndex]?.disabled) {
            items[activeIndex]?.onSelect()
            close()
          }
          break
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    // Auto-focus the menu for keyboard navigation
    requestAnimationFrame(() => menuRef.current?.focus())

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open, close, items, activeIndex])

  return (
    <>
      <span
        onContextMenu={handleContextMenu}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchMove={handleTouchMove}
        className="contents"
      >
        {children}
      </span>

      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div
              ref={menuRef}
              id={menuId}
              role="menu"
              tabIndex={-1}
              aria-label="Opciones"
              style={{ position: 'fixed', left: position.x, top: position.y, zIndex: 9999 }}
              initial={{ opacity: 0, scale: 0.94, y: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -4 }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}
              className="
                min-w-[180px] rounded-xl border border-gray-200
                bg-white py-1.5 shadow-2xl outline-none
              "
            >
              {items.map((item, i) => (
                <button
                  key={item.id}
                  role="menuitem"
                  aria-disabled={item.disabled}
                  tabIndex={i === activeIndex ? 0 : -1}
                  disabled={item.disabled}
                  className={`
                    flex w-full items-center gap-2.5 px-3 py-2 text-sm text-left
                    outline-none transition-colors
                    disabled:cursor-not-allowed disabled:opacity-40
                    ${
                      item.destructive
                        ? `text-red-600 ${i === activeIndex ? 'bg-red-50' : 'hover:bg-red-50'}`
                        : `text-gray-700 ${i === activeIndex ? 'bg-gray-100' : 'hover:bg-gray-50'}`
                    }
                  `}
                  onMouseEnter={() => setActiveIndex(i)}
                  onClick={() => {
                    if (!item.disabled) {
                      item.onSelect()
                      close()
                    }
                  }}
                >
                  {item.icon && (
                    <span className="flex-shrink-0" aria-hidden="true">
                      {item.icon}
                    </span>
                  )}
                  {item.label}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  )
}
