import {
  useState,
  useRef,
  useCallback,
  useId,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { motion, AnimatePresence } from 'framer-motion'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ComboboxOption {
  id: string
  label: string
  group?: string
  meta?: string
}

interface ComboboxProps {
  options: ComboboxOption[]
  value: string | null
  onChange: (id: string) => void
  placeholder?: string
  label: string
  disabled?: boolean
  className?: string
}

// ─── Fuzzy Match ──────────────────────────────────────────────────────────────

function fuzzyMatch(option: ComboboxOption, query: string): boolean {
  const q = query.toLowerCase()
  const label = option.label.toLowerCase()
  let qi = 0
  for (const char of label) {
    if (char === q[qi]) qi++
    if (qi === q.length) return true
  }
  return false
}

// ─── Component ────────────────────────────────────────────────────────────────

export function Combobox({
  options,
  value,
  onChange,
  placeholder = 'Buscar...',
  label,
  disabled = false,
  className,
}: ComboboxProps) {
  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)

  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const inputId = useId()
  const listId = useId()

  // Filtered options
  const filtered = query ? options.filter((o) => fuzzyMatch(o, query)) : options

  // Group options preserving insertion order
  const groups: Map<string, ComboboxOption[]> = new Map()
  for (const opt of filtered) {
    const g = opt.group ?? ''
    if (!groups.has(g)) groups.set(g, [])
    groups.get(g)!.push(opt)
  }

  const flatFiltered = Array.from(groups.values()).flat()

  const open = useCallback(() => {
    setIsOpen(true)
    setActiveIndex(-1)
  }, [])

  const close = useCallback(() => {
    setIsOpen(false)
    setActiveIndex(-1)
    inputRef.current?.focus()
  }, [])

  const selectOption = useCallback(
    (id: string) => {
      const opt = options.find((o) => o.id === id)
      if (opt) {
        setQuery(opt.label)
        onChange(id)
      }
      close()
    },
    [options, onChange, close]
  )

  const scrollActiveIntoView = useCallback((index: number) => {
    const list = listRef.current
    if (!list) return
    list.querySelector<HTMLLIElement>(`[data-index="${index}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [])

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      switch (e.key) {
        case 'ArrowDown': {
          e.preventDefault()
          if (!isOpen) open()
          setActiveIndex((i) => {
            const next = Math.min(i + 1, flatFiltered.length - 1)
            scrollActiveIntoView(next)
            return next
          })
          break
        }
        case 'ArrowUp': {
          e.preventDefault()
          setActiveIndex((i) => {
            const prev = Math.max(i - 1, 0)
            scrollActiveIntoView(prev)
            return prev
          })
          break
        }
        case 'Enter': {
          e.preventDefault()
          if (activeIndex >= 0 && flatFiltered[activeIndex]) {
            selectOption(flatFiltered[activeIndex].id)
          }
          break
        }
        case 'Escape': {
          e.preventDefault()
          close()
          break
        }
      }
    },
    [isOpen, activeIndex, flatFiltered, open, close, selectOption, scrollActiveIntoView]
  )

  const selectedLabel = value ? options.find((o) => o.id === value)?.label : undefined

  return (
    <div ref={containerRef} className={`relative ${className ?? ''}`}>
      <label
        htmlFor={inputId}
        className="mb-1 block text-sm font-medium text-gray-700"
      >
        {label}
      </label>

      <div className="relative">
        <input
          ref={inputRef}
          id={inputId}
          role="combobox"
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-autocomplete="list"
          aria-controls={listId}
          aria-activedescendant={
            activeIndex >= 0 ? `option-${flatFiltered[activeIndex]?.id}` : undefined
          }
          type="text"
          value={query || selectedLabel || ''}
          placeholder={placeholder}
          disabled={disabled}
          onChange={(e) => {
            setQuery(e.target.value)
            open()
          }}
          onFocus={open}
          onBlur={(e) => {
            if (!containerRef.current?.contains(e.relatedTarget as Node)) {
              close()
            }
          }}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          className="
            w-full rounded-lg border border-gray-300 bg-white px-3 py-2 pr-8 text-sm
            placeholder:text-gray-400
            focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20
            disabled:cursor-not-allowed disabled:bg-gray-50
          "
        />
        {/* Chevron icon */}
        <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && flatFiltered.length > 0 && (
          <motion.ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label={label}
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.12 }}
            className="
              absolute z-50 mt-1.5 max-h-64 w-full overflow-auto
              rounded-xl border border-gray-200 bg-white py-1.5 shadow-xl
            "
          >
            {Array.from(groups.entries()).map(([groupName, groupOptions]) => (
              <li key={groupName} role="presentation">
                {groupName && (
                  <div
                    className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wider text-gray-400"
                    aria-hidden="true"
                  >
                    {groupName}
                  </div>
                )}
                <ul role="group" aria-label={groupName || undefined}>
                  {groupOptions.map((opt) => {
                    const flatIndex = flatFiltered.findIndex((f) => f.id === opt.id)
                    const isActive = flatIndex === activeIndex
                    const isSelected = opt.id === value

                    return (
                      <li
                        key={opt.id}
                        id={`option-${opt.id}`}
                        data-index={flatIndex}
                        role="option"
                        aria-selected={isSelected}
                        className={`
                          flex cursor-pointer select-none items-center gap-2 px-3 py-2 text-sm
                          ${isActive ? 'bg-indigo-50 text-indigo-700' : 'text-gray-800 hover:bg-gray-50'}
                        `}
                        // mousedown fires before blur, so it prevents the input from losing focus
                        onMouseDown={(e) => {
                          e.preventDefault()
                          selectOption(opt.id)
                        }}
                        onMouseEnter={() => setActiveIndex(flatIndex)}
                      >
                        <span className="flex-1 truncate">{opt.label}</span>
                        {isSelected && (
                          <svg className="h-4 w-4 flex-shrink-0 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                        {opt.meta && (
                          <span className="text-xs text-gray-400">{opt.meta}</span>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </li>
            ))}
          </motion.ul>
        )}

        {isOpen && flatFiltered.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="
              absolute z-50 mt-1.5 w-full rounded-xl border border-gray-200
              bg-white px-3 py-4 text-center text-sm text-gray-400 shadow-xl
            "
          >
            Sin resultados
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export type { ReactNode }
