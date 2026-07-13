import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { RouterGuard } from '@/core/auth/RouterGuard'
import { ErrorBoundary } from '@/core/ErrorBoundary'

// Eagerly loaded (small, always needed)
import { LandingPage } from '@/app/LandingPage'
import { AgentLayout } from '@/app/AgentLayout'
import { ClientLayout } from '@/portal/ClientLayout'
import { LoginPage } from '@/app/LoginPage'

// Lazy loaded — code split by route
const AgentDashboardPage  = lazy(() => import('@/app/DashboardPage').then(m => ({ default: m.DashboardPage })))
const AgentProjectsPage   = lazy(() => import('@/app/projects/AgentProjectsPage').then(m => ({ default: m.AgentProjectsPage })))
const AgentProjectDetail  = lazy(() => import('@/app/projects/AgentProjectDetailPage').then(m => ({ default: m.AgentProjectDetailPage })))
const ClientsPage         = lazy(() => import('@/app/ClientsPage').then(m => ({ default: m.ClientsPage })))
const BillingPage         = lazy(() => import('@/app/BillingPage').then(m => ({ default: m.BillingPage })))
const CalendarPage        = lazy(() => import('@/app/CalendarPage').then(m => ({ default: m.CalendarPage })))
const TemplatesFullPage   = lazy(() => import('@/app/TemplatesPage').then(m => ({ default: m.TemplatesFullPage })))
const IntegrationsPage    = lazy(() => import('@/app/IntegrationsPage').then(m => ({ default: m.IntegrationsPage })))
const ClientProjectsPage  = lazy(() => import('@/portal/projects/ClientProjectsPage').then(m => ({ default: m.ClientProjectsPage })))
const ClientProjectDetail = lazy(() => import('@/portal/projects/ClientProjectDetailPage').then(m => ({ default: m.ClientProjectDetailPage })))

function PageLoader() {
  return (
    <div className="flex h-full items-center justify-center" aria-live="polite">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
    </div>
  )
}

// Route transition wrapper
function AnimatedRoutes() {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname.split('/')[2] ?? location.pathname}
        className="h-full"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.18, ease: 'easeInOut' }}
      >
        <Suspense fallback={<PageLoader />}>
          <Routes location={location}>
            {/* Root */}
            <Route index element={<Navigate to="/home" replace />} />
            <Route path="/home" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />

            {/* Agent */}
            <Route path="/app" element={<RouterGuard requiredRole="agent"><AgentLayout /></RouterGuard>}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard"    element={<ErrorBoundary label="Panel"><AgentDashboardPage /></ErrorBoundary>} />
              <Route path="projects"     element={<ErrorBoundary label="Proyectos"><AgentProjectsPage /></ErrorBoundary>} />
              <Route path="projects/:id" element={<ErrorBoundary label="Proyecto"><AgentProjectDetail /></ErrorBoundary>} />
              <Route path="clients"      element={<ErrorBoundary label="Clientes"><ClientsPage /></ErrorBoundary>} />
              <Route path="billing"      element={<ErrorBoundary label="Facturación"><BillingPage /></ErrorBoundary>} />
              <Route path="calendar"     element={<ErrorBoundary label="Calendario"><CalendarPage /></ErrorBoundary>} />
              <Route path="templates"    element={<ErrorBoundary label="Plantillas"><TemplatesFullPage /></ErrorBoundary>} />
              <Route path="integrations" element={<ErrorBoundary label="Integraciones"><IntegrationsPage /></ErrorBoundary>} />
            </Route>

            {/* Client portal */}
            <Route path="/portal" element={<RouterGuard requiredRole="client"><ClientLayout /></RouterGuard>}>
              <Route index element={<Navigate to="projects" replace />} />
              <Route path="projects"     element={<ErrorBoundary label="Portal"><ClientProjectsPage /></ErrorBoundary>} />
              <Route path="projects/:id" element={<ErrorBoundary label="Proyecto cliente"><ClientProjectDetail /></ErrorBoundary>} />
            </Route>

            <Route path="*" element={<Navigate to="/home" replace />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  )
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <AnimatedRoutes />
    </BrowserRouter>
  )
}
