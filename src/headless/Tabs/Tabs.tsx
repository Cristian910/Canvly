import {
  createContext,
  useContext,
  useId,
  useState,
  useRef,
  useCallback,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { motion } from 'framer-motion'

// ─── Context ──────────────────────────────────────────────────────────────────

interface TabsContextValue {
  activeTab: string
  setActiveTab: (id: string) => void
  indicatorLayoutId: string
  registerTab: (id: string) => void
  tabOrder: React.MutableRefObject<string[]>
}

const TabsContext = createContext<TabsContextValue | null>(null)

function useTabs() {
  const ctx = useContext(TabsContext)
  if (!ctx) throw new Error('Tab components must be used within <Tabs>')
  return ctx
}

// ─── Root ─────────────────────────────────────────────────────────────────────

interface TabsProps {
  defaultTab: string
  children: ReactNode
  className?: string
}

export function Tabs({ defaultTab, children, className }: TabsProps) {
  const [activeTab, setActiveTab] = useState(defaultTab)
  // Unique per instance — multiple Tabs on the same page don't share the indicator animation
  const indicatorLayoutId = useId()
  const tabOrder = useRef<string[]>([])

  const registerTab = useCallback((id: string) => {
    if (!tabOrder.current.includes(id)) {
      tabOrder.current.push(id)
    }
  }, [])

  return (
    <TabsContext.Provider value={{ activeTab, setActiveTab, indicatorLayoutId, registerTab, tabOrder }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  )
}

// ─── TabList ──────────────────────────────────────────────────────────────────

export function TabList({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      role="tablist"
      aria-orientation="horizontal"
      className={`relative flex overflow-x-auto overflow-y-hidden border-b border-gray-200 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${className ?? ''}`}
    >
      {children}
    </div>
  )
}

// ─── Tab ──────────────────────────────────────────────────────────────────────

interface TabProps {
  id: string
  children: ReactNode
  className?: string
}

export function Tab({ id, children, className }: TabProps) {
  const { activeTab, setActiveTab, indicatorLayoutId, registerTab, tabOrder } = useTabs()
  registerTab(id)

  const isActive = activeTab === id

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLButtonElement>) => {
      const order = tabOrder.current
      const currentIndex = order.indexOf(id)

      if (e.key === 'ArrowRight') {
        e.preventDefault()
        const next = order[(currentIndex + 1) % order.length]
        setActiveTab(next)
        document.querySelector<HTMLButtonElement>(`[data-tab-id="${next}"]`)?.focus()
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        const prev = order[(currentIndex - 1 + order.length) % order.length]
        setActiveTab(prev)
        document.querySelector<HTMLButtonElement>(`[data-tab-id="${prev}"]`)?.focus()
      }
    },
    [id, tabOrder, setActiveTab]
  )

  return (
    <button
      role="tab"
      data-tab-id={id}
      aria-selected={isActive}
      aria-controls={`tabpanel-${id}`}
      id={`tab-${id}`}
      tabIndex={isActive ? 0 : -1}
      onClick={() => setActiveTab(id)}
      onKeyDown={handleKeyDown}
      className={`
        relative flex-shrink-0 whitespace-nowrap px-4 py-2.5 text-sm font-medium outline-none
        focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1
        transition-colors duration-150
        ${isActive ? 'text-indigo-600' : 'text-gray-500 hover:text-gray-800'}
        ${className ?? ''}
      `}
    >
      {children}
      {/*
       * layoutId is shared across all Tab instances in this Tabs component.
       * Framer Motion animates the indicator from the previously active tab
       * to the newly active one using FLIP — no manual position calculation needed.
       *
       * Spring values:
       * stiffness: 400 — snappy response, indicator feels attached to the tab
       * damping: 35 — prevents overshoot while keeping a physical feel
       */}
      {isActive && (
        <motion.div
          layoutId={indicatorLayoutId}
          className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600"
          transition={{ type: 'spring', stiffness: 400, damping: 35 }}
        />
      )}
    </button>
  )
}

// ─── TabPanel ─────────────────────────────────────────────────────────────────

interface TabPanelProps {
  id: string
  children: ReactNode
  className?: string
}

export function TabPanel({ id, children, className }: TabPanelProps) {
  const { activeTab } = useTabs()
  const isActive = activeTab === id

  return (
    <div
      role="tabpanel"
      id={`tabpanel-${id}`}
      aria-labelledby={`tab-${id}`}
      tabIndex={0}
      hidden={!isActive}
      className={`outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${className ?? ''}`}
    >
      {isActive && children}
    </div>
  )
}
