import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { MOCK_PROJECTS, ALL_CLIENTS, MOCK_INVOICES, MOCK_NOTIFICATIONS, MOCK_TEMPLATES, MOCK_INTEGRATIONS, MOCK_PLAN } from '@/mocks/data'
import type { Project, Phase, Client, Invoice, Notification, ProjectTemplate, Integration, OrgPlan, Delivery } from '@/types'

interface ProjectsStore {
  projects: Project[]
  clients: Client[]
  invoices: Invoice[]
  notifications: Notification[]
  templates: ProjectTemplate[]
  integrations: Integration[]
  plan: OrgPlan
  // Projects
  addProject: (project: Project) => void
  updateProject: (project: Project) => void
  deleteProject: (id: string) => void
  // Phases
  updatePhaseDate: (projectId: string, phaseId: string, newStart: string, newEnd: string) => void
  addPhase: (projectId: string, phase: Phase) => void
  updatePhase: (projectId: string, phase: Phase) => void
  deletePhase: (projectId: string, phaseId: string) => void
  // Deliveries
  addDelivery: (projectId: string, delivery: Delivery) => void
  updateDelivery: (projectId: string, delivery: Delivery) => void
  // Clients
  addClient: (client: Client) => void
  updateClient: (client: Client) => void
  // Invoices
  addInvoice: (invoice: Invoice) => void
  updateInvoice: (invoice: Invoice) => void
  deleteInvoice: (id: string) => void
  // Notifications
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
  addNotification: (n: Notification) => void
  // Templates
  addTemplate: (template: ProjectTemplate) => void
  deleteTemplate: (id: string) => void
  // Integrations
  updateIntegration: (integration: Integration) => void
}

export const useProjectsStore = create<ProjectsStore>()(
  persist(
    (set) => ({
      projects: MOCK_PROJECTS,
      clients: ALL_CLIENTS,
      invoices: MOCK_INVOICES,
      notifications: MOCK_NOTIFICATIONS,
      templates: MOCK_TEMPLATES,
      integrations: MOCK_INTEGRATIONS,
      plan: MOCK_PLAN,

      addProject: (p) => set((s) => ({ projects: [p, ...s.projects] })),
      updateProject: (p) => set((s) => ({ projects: s.projects.map((x) => (x.id === p.id ? p : x)) })),
      deleteProject: (id) => set((s) => ({ projects: s.projects.filter((p) => p.id !== id) })),

      updatePhaseDate: (pid, phId, ns, ne) =>
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === pid
              ? { ...p, phases: p.phases.map((ph) => (ph.id === phId ? { ...ph, startDate: ns, endDate: ne } : ph)) }
              : p
          ),
        })),

      addPhase: (pid, phase) =>
        set((s) => ({ projects: s.projects.map((p) => (p.id === pid ? { ...p, phases: [...p.phases, phase] } : p)) })),

      updatePhase: (pid, phase) =>
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === pid ? { ...p, phases: p.phases.map((ph) => (ph.id === phase.id ? phase : ph)) } : p
          ),
        })),

      deletePhase: (pid, phId) =>
        set((s) => ({
          projects: s.projects.map((p) => (p.id === pid ? { ...p, phases: p.phases.filter((ph) => ph.id !== phId) } : p)),
        })),

      addDelivery: (pid, delivery) =>
        set((s) => ({
          projects: s.projects.map((p) => (p.id === pid ? { ...p, deliveries: [...p.deliveries, delivery] } : p)),
        })),

      updateDelivery: (pid, delivery) =>
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === pid
              ? { ...p, deliveries: p.deliveries.map((d) => (d.id === delivery.id ? delivery : d)) }
              : p
          ),
        })),

      addClient: (c) => set((s) => ({ clients: [...s.clients, c] })),
      updateClient: (c) => set((s) => ({ clients: s.clients.map((x) => (x.id === c.id ? c : x)) })),

      addInvoice: (inv) => set((s) => ({ invoices: [inv, ...s.invoices] })),
      updateInvoice: (inv) => set((s) => ({ invoices: s.invoices.map((x) => (x.id === inv.id ? inv : x)) })),
      deleteInvoice: (id) => set((s) => ({ invoices: s.invoices.filter((x) => x.id !== id) })),

      markNotificationRead: (id) =>
        set((s) => ({ notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) })),
      markAllNotificationsRead: () =>
        set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) })),
      addNotification: (n) => set((s) => ({ notifications: [n, ...s.notifications] })),

      addTemplate: (t) => set((s) => ({ templates: [...s.templates, t] })),
      deleteTemplate: (id) => set((s) => ({ templates: s.templates.filter((t) => t.id !== id) })),

      updateIntegration: (int) =>
        set((s) => ({ integrations: s.integrations.map((x) => (x.id === int.id ? int : x)) })),
    }),
    { name: 'canvly-v2' }
  )
)
